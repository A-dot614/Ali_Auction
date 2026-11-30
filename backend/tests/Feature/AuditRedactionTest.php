<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use App\Services\AuditService;
use Tests\TestCase;

class AuditRedactionTest extends TestCase
{
    public function test_audit_service_redacts_sensitive_values_in_reason_and_nested_metadata(): void
    {
        $user = User::factory()->create(['email' => 'audit-owner@example.com']);
        $secret = 'pk_test_'.str_repeat('A', 40);
        $longValue = str_repeat('B', 700);
        $signedUrl = 'https://verify.test/api/v1/auth/verify-email/1/hash?signature=abc123&expires=1234567890';

        $log = app(AuditService::class)->record(
            'security.test',
            'user',
            (string) $user->id,
            [
                'email' => $user->email,
                'nested' => [
                    'contact' => $user->email,
                    'secret_key' => $secret,
                    'items' => [
                        ['token' => $longValue, 'safe' => 'ok'],
                    ],
                ],
            ],
            "Login for {$user->email} with {$secret} via {$signedUrl} and {$longValue}",
            $user,
        );

        $raw = (string) json_encode($log->fresh()->toArray());

        $this->assertStringNotContainsString($user->email, $raw);
        $this->assertStringNotContainsString($secret, $raw);
        $this->assertStringNotContainsString($signedUrl, $raw);
        $this->assertStringNotContainsString('signature=', $raw);
        $this->assertStringNotContainsString($longValue, $raw);
        $this->assertStringContainsString('[email_redacted]', (string) $log->reason);
        $this->assertStringContainsString('[key_redacted]', (string) $log->reason);
        $this->assertStringContainsString('[url_redacted]', (string) $log->reason);

        $metadata = $log->fresh()->metadata;
        $this->assertArrayNotHasKey('email', $metadata);
        $this->assertArrayNotHasKey('secret_key', $metadata['nested']);
        $this->assertArrayNotHasKey('token', $metadata['nested']['items'][0]);
        $this->assertSame('ok', $metadata['nested']['items'][0]['safe']);
    }

    public function test_failed_login_audit_is_neutral_and_does_not_store_submitted_email(): void
    {
        $email = 'failed-login@example.com';

        $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'wrong-password',
        ])->assertUnprocessable();

        $log = AuditLog::where('action', 'auth.login_failed')->latest('id')->firstOrFail();

        $this->assertSame('failed_login', $log->reason);
        $this->assertSame([], $log->metadata);
        $this->assertStringNotContainsString($email, (string) json_encode($log->toArray()));
    }
}
