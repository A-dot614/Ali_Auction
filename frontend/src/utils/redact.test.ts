import { describe, expect, it } from 'vitest';
import { redactException } from './redact';

describe('redactException', () => {
  it('redacts emails, absolute paths, credentials and long identifiers', () => {
    const input =
      'RuntimeException: failed for alice@example.com in /srv/app/Http/Controllers/Auth.php ' +
      'token=abcdef123456789abcdef Bearer abcdefghijklmnopqrstuvwxyz0123456789 ' +
      '0123456789abcdef0123456789abcdef ' +
      'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

    const result = redactException(input);

    expect(result).not.toContain('alice@example.com');
    expect(result).not.toContain('/srv/app');
    expect(result).not.toMatch(/token=[A-Za-z0-9]+/i);
    expect(result).not.toMatch(/Bearer\s+[A-Za-z0-9]/i);
    expect(result).not.toMatch(/[0-9a-f]{16,}/i);
    expect(result).not.toMatch(/A{24,}/);
    expect(result).toContain('[email]');
    expect(result).toContain('[path]');
  });

  it('keeps only the first line and truncates long messages', () => {
    const result = redactException(`short summary\nstack trace with details ${'x'.repeat(300)}`);

    expect(result).toBe('short summary');
    expect(redactException('word '.repeat(100))).toHaveLength(141);
  });
});
