<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Request;

class AuditService
{
    private const BLOCKED_KEYS = [
        'password', 'password_confirmation', 'current_password', 'new_password',
        'token', 'access_token', 'refresh_token', 'challenge_token', 'verification_token',
        'api_key', 'apikey', 'secret', 'secrets', 'client_secret', 'authorization',
        'card_number', 'cvv', 'email', 'email_address', 'verification_url', 'signature',
    ];

    private const BLOCKED_KEY_PATTERN = '/password|passphrase|token|secret|api[_\-]?key|authorization|email|signature|verification[_\-]?url|cvv|card[_\-]?number/i';

    private const MAX_TEXT_LENGTH = 500;

    public function record(
        string $action,
        string $targetType,
        ?string $targetId = null,
        array $metadata = [],
        ?string $reason = null,
        ?User $actor = null,
    ): AuditLog {
        $safeMetadata = $this->redact($metadata);

        return AuditLog::create([
            'actor_user_id' => ($actor ?? Request::user())?->id,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'reason' => $this->sanitizeText($reason),
            'metadata' => $safeMetadata,
            'ip_address' => Request::ip(),
            'created_at' => now(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $metadata
     * @return array<string, mixed>
     */
    private function redact(array $metadata, int $depth = 0): array
    {
        if ($depth >= 5) {
            return ['_truncated' => true];
        }

        $safe = [];

        foreach ($metadata as $key => $value) {
            if (is_string($key) && $this->isSensitiveKey($key)) {
                continue;
            }

            if (is_array($value)) {
                $safe[$key] = $this->redact($value, $depth + 1);

                continue;
            }

            $safe[$key] = is_string($value) ? $this->sanitizeText($value) : $value;
        }

        return $safe;
    }

    private function isSensitiveKey(string $key): bool
    {
        return in_array(mb_strtolower($key), self::BLOCKED_KEYS, true)
            || preg_match(self::BLOCKED_KEY_PATTERN, $key) === 1;
    }

    private function sanitizeText(?string $text): ?string
    {
        if ($text === null) {
            return null;
        }

        $sanitized = (string) preg_replace(
            [
                '/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/',
                '/https?:\/\/\S*(?:signature|expires)=[^\s"\']+/i',
                '/\b(?:sk|pk|rk|whsec)_(?:live|test)_[A-Za-z0-9]+/i',
                '/\b[a-f0-9]{32,}\b/i',
                '/\b[A-Za-z0-9+\/]{40,}={0,2}\b/',
                '/\b(password|secret|token|authorization|api[_\-]?key)\s*[:=]\s*\S+/i',
            ],
            [
                '[email_redacted]',
                '[url_redacted]',
                '[key_redacted]',
                '[token_redacted]',
                '[token_redacted]',
                '$1=[redacted]',
            ],
            $text,
        );

        if (mb_strlen($sanitized) > self::MAX_TEXT_LENGTH) {
            return mb_substr($sanitized, 0, self::MAX_TEXT_LENGTH).'… [truncated]';
        }

        return $sanitized;
    }
}
