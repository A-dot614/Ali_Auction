<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Role;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;

class AuthService
{
    public function __construct(
        private readonly NotificationService $notifications,
        private readonly AuditService $audit,
        private readonly MfaService $mfa,
    ) {}

    /**
     * @param  array{name: string, email: string, password: string, phone?: string, province_code?: string, account_type?: string, store_name?: string}  $data
     * @return array{user: User, token: string}
     */
    public function register(array $data): array
    {
        return DB::transaction(function () use ($data): array {
            $user = User::create([
                'name' => $data['name'],
                'email' => mb_strtolower($data['email']),
                'password' => Hash::make($data['password']),
                'phone' => $data['phone'] ?? null,
                'province_code' => $data['province_code'] ?? null,
                'status' => 'pending_verification',
            ]);

            UserProfile::create([
                'user_id' => $user->id,
                'display_name' => $data['name'],
                'province_code' => $data['province_code'] ?? null,
            ]);

            $buyerRole = Role::firstOrCreate(
                ['slug' => 'buyer'],
                ['name' => 'Buyer'],
            );
            $user->roles()->syncWithoutDetaching([$buyerRole->id]);

            if (($data['account_type'] ?? 'buyer') === 'seller') {
                $sellerRole = Role::firstOrCreate(
                    ['slug' => 'seller'],
                    ['name' => 'Seller'],
                );
                $user->roles()->syncWithoutDetaching([$sellerRole->id]);

                $storeName = trim((string) ($data['store_name'] ?? '')) ?: $data['name'];
                $baseSlug = \Illuminate\Support\Str::slug($storeName) ?: 'store-'.$user->id;
                $slug = $baseSlug;
                $suffix = 2;

                while (\App\Models\SellerProfile::where('store_slug', $slug)->exists()) {
                    $slug = $baseSlug.'-'.$suffix;
                    $suffix++;
                }

                \App\Models\SellerProfile::create([
                    'user_id' => $user->id,
                    'seller_type' => 'individual',
                    'store_name' => $storeName,
                    'store_slug' => $slug,
                    'status' => 'draft',
                    'verification_status' => 'not_submitted',
                ]);
            }

            $verificationUrl = $this->verificationUrl($user);
            $this->notifications->notify(
                $user,
                'email_verification',
                'Verify your AliAuction email',
                'Welcome to AliAuction. Please verify your email using the secure link sent to your inbox.',
                ['url' => $verificationUrl],
            );

            $this->audit->record('auth.registered', 'user', (string) $user->id, ['email' => $user->email], null, $user);

            return [
                'user' => $user->load('roles', 'profile'),
                'token' => $user->createToken('web')->plainTextToken,
            ];
        });
    }

    /**
     * @return array{user: User, token: string}|array{mfa_required: true, challenge_token: string, message: string}
     */
    public function login(string $email, string $password, ?string $deviceName = null): array
    {
        $user = User::where('email', mb_strtolower($email))->first();

        if ($user === null || ! Hash::check($password, $user->password)) {
            $this->audit->record('auth.login_failed', 'user', null, [], 'failed_login');

            throw DomainException::unprocessable('The provided credentials are incorrect.', 'INVALID_CREDENTIALS');
        }

        if ($user->status === 'suspended') {
            throw DomainException::forbidden('This account is suspended.', 'ACCOUNT_SUSPENDED');
        }

        if ($user->status === 'closed') {
            throw DomainException::forbidden('This account is closed.', 'ACCOUNT_CLOSED');
        }

        $user->forceFill(['last_login_at' => now()])->save();
        $this->audit->record('auth.login', 'user', (string) $user->id, [], null, $user);

        if ($this->mfa->isChallengeRequired($user)) {
            $challengeToken = $this->mfa->createChallenge($user);
            $this->audit->record('auth.mfa_challenge_issued', 'user', (string) $user->id, [], null, $user);

            return [
                'mfa_required' => true,
                'challenge_token' => $challengeToken,
                'message' => 'Multi-factor authentication is required.',
            ];
        }

        return [
            'user' => $user->load('roles', 'profile'),
            'token' => $user->createToken($deviceName ?? 'web')->plainTextToken,
        ];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()?->delete();
        $this->audit->record('auth.logout', 'user', (string) $user->id, [], null, $user);
    }

    public function changePassword(User $user, string $currentPassword, string $newPassword): void
    {
        if (! Hash::check($currentPassword, $user->password)) {
            throw DomainException::unprocessable('The current password is incorrect.', 'INVALID_CURRENT_PASSWORD');
        }

        $user->forceFill(['password' => Hash::make($newPassword)])->save();
        $user->tokens()->delete();
        $this->audit->record('auth.password_changed', 'user', (string) $user->id, [], null, $user);
    }

    /**
     * @return array<int, array{id: int, name: string, created_at: string|null, last_used_at: string|null}>
     */
    public function tokens(User $user): array
    {
        return $user->tokens()
            ->get(['id', 'name', 'created_at', 'last_used_at'])
            ->map(fn ($token): array => [
                'id' => $token->id,
                'name' => $token->name,
                'created_at' => $token->created_at?->toIso8601String(),
                'last_used_at' => $token->last_used_at?->toIso8601String(),
            ])
            ->all();
    }

    public function revokeAllTokens(User $user): void
    {
        $user->tokens()->delete();
        $this->audit->record('auth.tokens_revoked', 'user', (string) $user->id, [], null, $user);
    }

    public function verifyEmail(int $userId, string $hash): User
    {
        $user = User::findOrFail($userId);

        if (! hash_equals((string) $hash, sha1($user->email))) {
            throw DomainException::unprocessable('The verification link is invalid.', 'INVALID_VERIFICATION_TOKEN');
        }

        if ($user->hasVerifiedEmail()) {
            throw DomainException::conflict('The email is already verified.', 'ALREADY_VERIFIED');
        }

        $user->forceFill([
            'email_verified_at' => now(),
            'status' => $user->status === 'pending_verification' ? 'active' : $user->status,
        ])->save();

        $this->audit->record('auth.email_verified', 'user', (string) $user->id, [], null, $user);

        return $user->load('roles', 'profile');
    }

    public function resendVerification(User $user): void
    {
        if ($user->hasVerifiedEmail()) {
            throw DomainException::conflict('The email is already verified.', 'ALREADY_VERIFIED');
        }

        $url = $this->verificationUrl($user);
        $this->notifications->notify(
            $user,
            'email_verification',
            'Verify your AliAuction email',
            'A new verification email has been sent. Please check your inbox for the secure link.',
            ['url' => $url],
        );
    }

    public function sendPasswordResetLink(string $email): void
    {
        Password::sendResetLink(['email' => mb_strtolower($email)]);
    }

    /**
     * @param  array{token: string, email: string, password: string}  $data
     */
    public function resetPassword(array $data): void
    {
        $status = Password::reset(
            ['email' => mb_strtolower($data['email']), 'token' => $data['token'], 'password' => $data['password']],
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                ])->save();

                $user->tokens()->delete();
                $this->audit->record('auth.password_reset', 'user', (string) $user->id, [], null, $user);
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw DomainException::unprocessable('The password reset token is invalid or expired.', 'INVALID_RESET_TOKEN');
        }
    }

    /**
     * @param  array{name?: string, display_name?: string, phone?: string, province_code?: string, bio?: string}  $data
     */
    public function updateProfile(User $user, array $data): User
    {
        return DB::transaction(function () use ($user, $data): User {
            if (isset($data['name'])) {
                $user->name = $data['name'];
            }

            foreach (['phone', 'province_code'] as $field) {
                if (array_key_exists($field, $data)) {
                    $user->{$field} = $data[$field];
                }
            }

            $user->save();

            $profile = $user->profile()->firstOrCreate(
                ['user_id' => $user->id],
                ['display_name' => $user->name],
            );

            $profile->fill(array_filter([
                'display_name' => $data['display_name'] ?? null,
                'bio' => $data['bio'] ?? null,
                'province_code' => $data['province_code'] ?? null,
            ], fn (mixed $value): bool => $value !== null))->save();

            return $user->load('roles', 'profile');
        });
    }

    private function verificationUrl(User $user): string
    {
        return URL::temporarySignedRoute(
            'api.v1.auth.verify-email',
            now()->addDay(),
            ['id' => $user->id, 'hash' => sha1($user->email)],
            absolute: true,
        );
    }
}
