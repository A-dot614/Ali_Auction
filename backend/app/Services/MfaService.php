<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\MfaRecoveryCode;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class MfaService
{
    private const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    private const TOTP_PERIOD = 30;

    private const TOTP_DIGITS = 6;

    private const MAX_CHALLENGE_ATTEMPTS = 5;

    public function __construct(private readonly AuditService $audit) {}

    /**
     * @return array{enabled: bool, enrolled: bool, required: bool, confirmed_at: string|null}
     */
    public function status(User $user): array
    {
        $mfa = $user->mfa;

        return [
            'enabled' => $this->isChallengeRequired($user),
            'enrolled' => $mfa !== null,
            'required' => $this->isRequired($user),
            'confirmed_at' => $mfa?->confirmed_at?->toIso8601String(),
        ];
    }

    public function isRequired(User $user): bool
    {
        if (! (bool) config('mfa.enabled')) {
            return false;
        }

        $enforcedRoles = array_map(
            fn (string $role): string => mb_strtolower($role),
            (array) config('mfa.enforced_roles', []),
        );

        foreach ($user->roles as $role) {
            if (in_array(mb_strtolower($role->slug), $enforcedRoles, true)) {
                return true;
            }
        }

        return false;
    }

    public function isChallengeRequired(User $user): bool
    {
        $mfa = $user->mfa;

        return (bool) config('mfa.enabled')
            && $mfa !== null
            && $mfa->enabled
            && $mfa->confirmed_at !== null;
    }

    /**
     * @return array{secret: string, provisioning_uri: string}
     */
    public function enroll(User $user): array
    {
        $this->ensureFeatureEnabled();

        if ($this->isChallengeRequired($user)) {
            throw DomainException::conflict('Multi-factor authentication is already enabled.', 'MFA_ALREADY_ENABLED');
        }

        $secret = $this->generateSecret();
        $mfa = $user->mfa;

        if ($mfa === null) {
            $mfa = $user->mfa()->create([
                'secret' => $secret,
                'enabled' => false,
                'confirmed_at' => null,
            ]);
        } else {
            $mfa->update([
                'secret' => $secret,
                'enabled' => false,
                'confirmed_at' => null,
            ]);
        }

        $user->setRelation('mfa', $mfa);
        $user->recoveryCodes()->delete();

        $this->audit->record('auth.mfa_enrolled', 'user', (string) $user->id, [], null, $user);

        return [
            'secret' => $secret,
            'provisioning_uri' => $this->provisioningUri($user, $secret),
        ];
    }

    /**
     * @return array{enabled: true, recovery_codes: array<int, string>}
     */
    public function confirm(User $user, string $code): array
    {
        $this->ensureFeatureEnabled();

        $mfa = $user->mfa;

        if ($mfa === null || ! $this->verifyCode($mfa->secret, $code)) {
            throw DomainException::unprocessable('The authentication code is invalid.', 'INVALID_MFA_CODE');
        }

        $mfa->update([
            'enabled' => true,
            'confirmed_at' => now(),
        ]);
        $user->setRelation('mfa', $mfa->fresh());

        $recoveryCodes = $this->issueRecoveryCodes($user);

        $this->audit->record('auth.mfa_confirmed', 'user', (string) $user->id, [], null, $user);

        return [
            'enabled' => true,
            'recovery_codes' => $recoveryCodes,
        ];
    }

    public function disable(User $user, string $code): void
    {
        $this->ensureFeatureEnabled();

        $mfa = $user->mfa;

        if ($mfa === null || ! $mfa->enabled || $mfa->confirmed_at === null) {
            throw DomainException::unprocessable('Multi-factor authentication is not enabled.', 'MFA_NOT_ENABLED');
        }

        if (! $this->verifyCode($mfa->secret, $code) && ! $this->consumeRecoveryCode($user, $code)) {
            throw DomainException::unprocessable('The authentication code is invalid.', 'INVALID_MFA_CODE');
        }

        $user->recoveryCodes()->delete();
        $mfa->delete();
        $user->unsetRelation('mfa');

        $this->audit->record('auth.mfa_disabled', 'user', (string) $user->id, [], null, $user);
    }

    /**
     * @return array<int, string>
     */
    public function regenerateRecoveryCodes(User $user): array
    {
        $this->ensureFeatureEnabled();

        $mfa = $user->mfa;

        if ($mfa === null || ! $mfa->enabled || $mfa->confirmed_at === null) {
            throw DomainException::unprocessable('Multi-factor authentication is not enabled.', 'MFA_NOT_ENABLED');
        }

        $recoveryCodes = $this->issueRecoveryCodes($user);

        $this->audit->record('auth.mfa_recovery_codes_regenerated', 'user', (string) $user->id, [], null, $user);

        return $recoveryCodes;
    }

    public function createChallenge(User $user): string
    {
        $challengeToken = Str::random(64);

        Cache::put($this->challengeKey($challengeToken), [
            'user_id' => $user->id,
            'attempts' => 0,
        ], now()->addSeconds((int) config('mfa.challenge_ttl_seconds', 300)));

        return $challengeToken;
    }

    /**
     * @return array{user: User, token: string}
     */
    public function verifyChallenge(string $challengeToken, string $code): array
    {
        $this->ensureFeatureEnabled();

        $key = $this->challengeKey($challengeToken);
        $challenge = Cache::get($key);

        if (! is_array($challenge) || ! isset($challenge['user_id'])) {
            throw DomainException::unprocessable('The MFA challenge is invalid or expired.', 'INVALID_MFA_CHALLENGE');
        }

        if ((int) ($challenge['attempts'] ?? 0) >= self::MAX_CHALLENGE_ATTEMPTS) {
            Cache::forget($key);

            throw new DomainException('Too many MFA verification attempts.', 'MFA_TOO_MANY_ATTEMPTS', 429);
        }

        $user = User::findOrFail($challenge['user_id']);

        if (! $this->isChallengeRequired($user)) {
            Cache::forget($key);

            throw DomainException::unprocessable('The MFA challenge is invalid or expired.', 'INVALID_MFA_CHALLENGE');
        }

        $mfa = $user->mfa;

        if (! $this->verifyCode($mfa->secret, $code) && ! $this->consumeRecoveryCode($user, $code)) {
            $challenge['attempts'] = (int) ($challenge['attempts'] ?? 0) + 1;
            Cache::put($key, $challenge, now()->addSeconds((int) config('mfa.challenge_ttl_seconds', 300)));

            $this->audit->record('auth.mfa_challenge_failed', 'user', (string) $user->id, [], null, $user);

            throw DomainException::unprocessable('The authentication code is invalid.', 'INVALID_MFA_CODE');
        }

        Cache::forget($key);

        $this->audit->record('auth.mfa_challenge_verified', 'user', (string) $user->id, [], null, $user);

        return [
            'user' => $user->load('roles', 'profile'),
            'token' => $user->createToken('mfa')->plainTextToken,
        ];
    }

    public function generateTotp(string $secret, ?int $timestamp = null, int $digits = self::TOTP_DIGITS): string
    {
        $counter = intdiv($timestamp ?? now()->getTimestamp(), self::TOTP_PERIOD);
        $counterBytes = pack('N2', ($counter >> 32) & 0xFFFFFFFF, $counter & 0xFFFFFFFF);
        $hash = hash_hmac('sha1', $counterBytes, $this->decodeBase32($secret), true);
        $offset = ord($hash[19]) & 0x0F;
        $value = ((ord($hash[$offset]) & 0x7F) << 24)
            | ((ord($hash[$offset + 1]) & 0xFF) << 16)
            | ((ord($hash[$offset + 2]) & 0xFF) << 8)
            | (ord($hash[$offset + 3]) & 0xFF);

        return str_pad((string) ($value % (10 ** $digits)), $digits, '0', STR_PAD_LEFT);
    }

    public function verifyCode(string $secret, string $code): bool
    {
        if (preg_match('/^\d{6}$/', $code) !== 1) {
            return false;
        }

        $timestamp = now()->getTimestamp();
        $window = (int) config('mfa.totp_window', 1);

        for ($offset = -$window; $offset <= $window; $offset++) {
            if (hash_equals($this->generateTotp($secret, $timestamp + ($offset * self::TOTP_PERIOD)), $code)) {
                return true;
            }
        }

        return false;
    }

    private function ensureFeatureEnabled(): void
    {
        if (! (bool) config('mfa.enabled')) {
            throw DomainException::forbidden('Multi-factor authentication is not enabled.', 'MFA_DISABLED');
        }
    }

    private function generateSecret(): string
    {
        $bits = '';

        foreach (str_split(random_bytes(20)) as $byte) {
            $bits .= sprintf('%08b', ord($byte));
        }

        $secret = '';

        foreach (str_split($bits, 5) as $chunk) {
            $secret .= self::BASE32_ALPHABET[bindec($chunk)];
        }

        return $secret;
    }

    private function decodeBase32(string $secret): string
    {
        $bits = '';

        foreach (str_split(strtoupper(rtrim($secret, '='))) as $character) {
            $index = strpos(self::BASE32_ALPHABET, $character);

            if ($index === false) {
                throw DomainException::unprocessable('The MFA secret is invalid.', 'INVALID_MFA_SECRET');
            }

            $bits .= sprintf('%05b', $index);
        }

        $bytes = '';

        foreach (str_split($bits, 8) as $chunk) {
            if (strlen($chunk) === 8) {
                $bytes .= chr(bindec($chunk));
            }
        }

        return $bytes;
    }

    private function provisioningUri(User $user, string $secret): string
    {
        $issuer = (string) config('app.name', 'AliAuction');

        return sprintf(
            'otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=%d&period=%d',
            rawurlencode($issuer.':'.$user->email),
            $secret,
            rawurlencode($issuer),
            self::TOTP_DIGITS,
            self::TOTP_PERIOD,
        );
    }

    /**
     * @return array<int, string>
     */
    private function issueRecoveryCodes(User $user): array
    {
        return DB::transaction(function () use ($user): array {
            $user->recoveryCodes()->delete();
            $codes = [];

            for ($index = 0; $index < (int) config('mfa.recovery_codes_count', 8); $index++) {
                $code = sprintf(
                    '%s-%s-%s',
                    Str::upper(Str::random(4)),
                    Str::upper(Str::random(4)),
                    Str::upper(Str::random(4)),
                );

                $user->recoveryCodes()->create(['code_hash' => Hash::make($code)]);
                $codes[] = $code;
            }

            return $codes;
        });
    }

    private function consumeRecoveryCode(User $user, string $code): bool
    {
        /** @var MfaRecoveryCode $recoveryCode */
        foreach ($user->recoveryCodes()->whereNull('used_at')->get() as $recoveryCode) {
            if (! Hash::check($code, $recoveryCode->code_hash)) {
                continue;
            }

            $claimed = MfaRecoveryCode::whereKey($recoveryCode->id)
                ->whereNull('used_at')
                ->update(['used_at' => now()]);

            if ($claimed === 1) {
                $this->audit->record('auth.mfa_recovery_used', 'user', (string) $user->id, [], null, $user);

                return true;
            }
        }

        return false;
    }

    private function challengeKey(string $challengeToken): string
    {
        return 'mfa_challenge:'.hash('sha256', $challengeToken);
    }
}
