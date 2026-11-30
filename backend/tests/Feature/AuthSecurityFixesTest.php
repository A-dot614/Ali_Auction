<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AuthSecurityFixesTest extends TestCase
{
    public function test_password_reset_does_not_activate_pending_user_until_verification(): void
    {
        $user = User::factory()->create([
            'email' => 'pending@example.com',
            'password' => bcrypt('old-password'),
            'status' => 'pending_verification',
            'email_verified_at' => null,
        ]);
        $token = Password::broker()->createToken($user);

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'reset-password1',
            'password_confirmation' => 'reset-password1',
        ])->assertOk();

        $user->refresh();
        $this->assertSame('pending_verification', $user->status);
        $this->assertNull($user->email_verified_at);
        $this->assertTrue(Hash::check('reset-password1', $user->password));

        $url = URL::temporarySignedRoute(
            'api.v1.auth.verify-email',
            now()->addDay(),
            ['id' => $user->id, 'hash' => sha1($user->email)],
            absolute: true,
        );

        $this->getJson($url)
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);

        $user->refresh();
        $this->assertSame('active', $user->status);
        $this->assertNotNull($user->email_verified_at);
    }

    public function test_change_password_revokes_tokens_and_records_audit(): void
    {
        $user = User::factory()->create(['password' => bcrypt('original-password1')]);
        $accessToken = $user->createToken('main');

        $this->withToken($accessToken->plainTextToken)
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'wrong-password1',
                'password' => 'changed-password1',
                'password_confirmation' => 'changed-password1',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_CURRENT_PASSWORD');

        $this->assertDatabaseHas('personal_access_tokens', ['id' => $accessToken->accessToken->id]);

        $this->withToken($accessToken->plainTextToken)
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'original-password1',
                'password' => 'changed-password1',
                'password_confirmation' => 'changed-password1',
            ])
            ->assertOk();

        $user->refresh();
        $this->assertTrue(Hash::check('changed-password1', $user->password));
        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $accessToken->accessToken->id]);
        $this->assertSame(1, AuditLog::where('action', 'auth.password_changed')
            ->where('actor_user_id', $user->id)
            ->count());

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $accessToken->accessToken->id]);
    }

    public function test_authenticated_user_can_list_and_revoke_tokens(): void
    {
        $user = User::factory()->create();
        $first = $user->createToken('first');
        $second = $user->createToken('second');

        $this->withToken($first->plainTextToken)
            ->getJson('/api/v1/auth/tokens')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure(['data' => [
                ['id', 'name', 'created_at', 'last_used_at'],
            ]]);

        $this->withToken($first->plainTextToken)
            ->postJson('/api/v1/auth/tokens/revoke-all')
            ->assertOk();

        $this->assertSame(0, $user->tokens()->count());
        $this->assertSame(1, AuditLog::where('action', 'auth.tokens_revoked')
            ->where('actor_user_id', $user->id)
            ->count());

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $first->accessToken->id]);
        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $second->accessToken->id]);
    }

    public function test_password_validation_rejects_overlong_values_on_all_password_endpoints(): void
    {
        $longPassword = str_repeat('a', 129);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Long Password',
            'email' => 'long-register@example.com',
            'password' => $longPassword,
            'password_confirmation' => $longPassword,
        ])->assertUnprocessable();

        $user = User::factory()->create(['password' => bcrypt('original-password1')]);
        $resetToken = Password::broker()->createToken($user);

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $resetToken,
            'email' => $user->email,
            'password' => $longPassword,
            'password_confirmation' => $longPassword,
        ])->assertUnprocessable();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'original-password1',
                'password' => $longPassword,
                'password_confirmation' => $longPassword,
            ])
            ->assertUnprocessable();
    }

    public function test_login_is_throttled_per_account_and_ip(): void
    {
        $email = 'login-throttle@example.com';
        User::factory()->create([
            'email' => $email,
            'password' => bcrypt('password123'),
        ]);
        $ip = $this->app['request']->ip();
        $accountKey = 'login:'.sha1($email).'|'.hash('sha256', (string) $ip);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => $email,
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->assertSame(5, RateLimiter::attempts(md5('login'.$accountKey)));

        $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'wrong-password',
        ])->assertTooManyRequests();

        User::factory()->create([
            'email' => 'other-account@example.com',
            'password' => bcrypt('password123'),
        ]);

        $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.9'])
            ->postJson('/api/v1/auth/login', [
                'email' => 'other-account@example.com',
                'password' => 'wrong-password',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_CREDENTIALS');
    }

    public function test_single_failed_login_does_not_lock_account(): void
    {
        $email = 'single-failure@example.com';
        User::factory()->create([
            'email' => $email,
            'password' => bcrypt('password123'),
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'wrong-password',
        ])->assertUnprocessable();

        $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ])->assertOk()
            ->assertJsonPath('data.email', $email);
    }
}
