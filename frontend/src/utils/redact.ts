/** Best-effort client-side sanitizer for operator-facing exception summaries. */
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const WINDOWS_PATH = /\b[A-Za-z]:\\[^\s'"<>]+/g;
const UNIX_PATH = /(?:^|[\s'"(=])(?:\/[A-Za-z0-9._~@-]+)+\/?/g;
const CREDENTIAL_PAIR = /\b(token|secret|password|api[_-]?key|authorization)\b\s*[:=]\s*["']?[^\s"',;]+/gi;
const BEARER_VALUE = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
const LONG_HEX = /\b[0-9a-f]{16,}\b/gi;
const LONG_BASE64 = /\b[A-Za-z0-9+/]{24,}={0,2}\b/g;

export function redactException(exception: string): string {
  const firstLine = exception.split(/\r?\n/)[0] ?? '';
  const sanitized = firstLine
    .replace(EMAIL, '[email]')
    .replace(WINDOWS_PATH, '[path]')
    .replace(UNIX_PATH, ' [path]')
    .replace(CREDENTIAL_PAIR, '$1=[redacted]')
    .replace(BEARER_VALUE, 'Bearer [redacted]')
    .replace(LONG_HEX, '[redacted]')
    .replace(LONG_BASE64, '[redacted]')
    .replace(/\s+/g, ' ')
    .trim();

  const truncated = sanitized.slice(0, 140);

  return truncated.length < sanitized.length ? `${truncated}…` : truncated;
}
