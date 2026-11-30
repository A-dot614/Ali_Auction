<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Role;
use App\Models\User;
use App\Models\UserMfa;
use App\Services\MfaService;
use Tests\TestCase;

class MfaFlowTest extends TestCase
{
    private const RFC_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

    private const RFC_CODE = '287082';

    public function test_mfa_is_disabled_by_default_and_login_is_unchanged(): void
    {
        config(['mfa.enabled' => false]);
        $user = User::factory()->create([
            'email' => 'default-login@example.com',
            'password' => bcrypt('password123'),
        ]);

        $status = $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/auth/mfa')
            ->assertOk()
            ->json('data');

        $this->assertFalse($status['enabled']);
        $this->assertFalse($status['enrolled']);
        $this->assertFalse($status['required']);
        $this->assertArrayHasKey('confirmed_at', $status);
        $this->assertNull($status['confirmed_at']);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertOk();

        $this->assertNotNull($login->json('meta.token'));
        $this->assertNull($login->json('data.mfa_required'));
    }

    public function test_totp_matches_rfc_6238_vector(): void
    {
        $service = app(MfaService::class);

        $this->assertSame('94287082', $service->generateTotp(self::RFC_SECRET, 59, 8));
        $this->assertSame(self::RFC_CODE, $service->generateTotp(self::RFC_SECRET, 59));

        $this->travelTo('1970-01-01 00:00:59 UTC');

        $this->assertSame(self::RFC_CODE, $service->generateTotp(self::RFC_SECRET));

        $this->travelBack();
    }

    public function test_enroll_confirm_and_disable_flow(): void
    {
        config(['mfa.enabled' => true]);
        $user = User::factory()->create(['email' => 'enroll@example.com']);

        $enroll = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/auth/mfa/enroll')
            ->assertOk();

        $secret = $enroll->json('data.secret');
        $this->assertNotSame('', $secret);
        $this->assertStringStartsWith('otpauth://totp/', $enroll->json('data.provisioning_uri'));

        $mfa = $user->mfa()->firstOrFail();
        $mfa->secret = self::RFC_SECRET;
        $mfa->save();
        $user->unsetRelation('mfa');

        $this->travelTo('1970-01-01 00:00:59 UTC');

        $confirm = $this->postJson('/api/v1/auth/mfa/confirm', ['code' => self::RFC_CODE])
            ->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonCount(8, 'data.recovery_codes');

        $this->assertNotNull($user->mfa()->firstOrFail()->confirmed_at);

        $this->postJson('/api/v1/auth/mfa/disable', ['code' => self::RFC_CODE])
            ->assertOk();

        $this->assertNull($user->mfa()->first());
        $audit = (string) json_encode(AuditLog::whereIn('action', [
            'auth.mfa_enrolled',
            'auth.mfa_confirmed',
            'auth.mfa_disabled',
        ])->get()->toArray());
        $this->assertStringNotContainsString($secret, $audit);
        $this->assertStringNotContainsString($confirm->json('data.recovery_codes.0'), $audit);

        $this->travelBack();
    }

    public function test_recovery_code_is_single_use_and_can_disable_mfa(): void
    {
        config(['mfa.enabled' => true]);
        $user = $this->confirmedUser();
        $service = app(MfaService::class);
        $codes = $service->regenerateRecoveryCodes($user);

        $challenge = $service->createChallenge($user);
        $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => $challenge,
            'code' => $codes[0],
        ])->assertOk();

        $this->assertSame(1, $user->recoveryCodes()->whereNotNull('used_at')->count());

        $secondChallenge = $service->createChallenge($user);
        $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => $secondChallenge,
            'code' => $codes[0],
        ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_MFA_CODE');

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/auth/mfa/disable', ['code' => $codes[1]])
            ->assertOk();

        $this->assertNull($user->mfa()->first());
    }

    public function test_login_requires_mfa_challenge_and_verification_returns_token(): void
    {
        config(['mfa.enabled' => true]);
        $user = $this->confirmedUser('challenge@example.com');
        $this->travelTo('1970-01-01 00:00:59 UTC');

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertOk();

        $this->assertTrue($login->json('data.mfa_required'));
        $this->assertNotNull($login->json('data.challenge_token'));
        $this->assertNull($login->json('meta.token'));

        $verify = $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => $login->json('data.challenge_token'),
            'code' => self::RFC_CODE,
        ])->assertOk();

        $token = $verify->json('meta.token');
        $this->assertNotNull($token);

        $this->withToken($token)
            ->getJson('/api/v1/me')
            ->assertOk();

        $this->travelBack();
    }

    public function test_wrong_mfa_code_is_rejected_without_consuming_challenge(): void
    {
        config(['mfa.enabled' => true]);
        $user = $this->confirmedUser('wrong-code@example.com');
        $this->travelTo('1970-01-01 00:00:59 UTC');

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertOk();
        $challengeToken = $login->json('data.challenge_token');

        $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => $challengeToken,
            'code' => '000000',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_MFA_CODE');

        $this->assertSame(1, AuditLog::where('action', 'auth.mfa_challenge_failed')->count());

        $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => $challengeToken,
            'code' => self::RFC_CODE,
        ])->assertOk();

        $this->travelBack();
    }

    public function test_mfa_endpoints_are_rate_limited(): void
    {
        config(['mfa.enabled' => true]);

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $this->postJson('/api/v1/auth/mfa/verify', [
                'challenge_token' => 'invalid',
                'code' => '000000',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/v1/auth/mfa/verify', [
            'challenge_token' => 'invalid',
            'code' => '000000',
        ])->assertTooManyRequests();
    }

    public function test_mfa_can_be_enforced_for_configured_roles(): void
    {
        config([
            'mfa.enabled' => true,
            'mfa.enforced_roles' => ['admin'],
        ]);
        $user = User::factory()->create();
        $user->roles()->attach(Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Admin']));

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/auth/mfa')
            ->assertOk()
            ->assertJsonPath('data.required', true);
    }

    private function confirmedUser(string $email = 'mfa@example.com', string $password = 'password123'): User
    {
        $user = User::factory()->create([
            'email' => $email,
            'password' => bcrypt($password),
        ]);
        UserMfa::factory()->for($user)->confirmed()->create(['secret' => self::RFC_SECRET]);

        return $user;
    }
}
