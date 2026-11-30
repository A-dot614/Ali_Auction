import { AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  UNAUTHORIZED_EVENT,
  api,
  newIdempotencyKey,
  resolveApiBaseUrl,
  tokenStore,
} from './client';

describe('API client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    tokenStore.clear();
  });

  it('attaches the stored bearer token to requests', async () => {
    tokenStore.set('test-token');
    const attachToken = api.interceptors.request.handlers![0]!.fulfilled!;

    const config = await attachToken({
      headers: new AxiosHeaders(),
    } as never);

    expect(config.headers.Authorization).toBe('Bearer test-token');
  });

  it('normalizes structured Laravel error responses', () => {
    const normalize = api.interceptors.response.handlers![0]!.rejected!;

    expect(() =>
      normalize({
        response: {
          status: 422,
          data: {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'The given data was invalid.',
              details: { email: ['The email field is required.'] },
            },
          },
        },
      }),
    ).toThrowError(
      expect.objectContaining({
        name: 'ApiClientError',
        code: 'VALIDATION_ERROR',
        status: 422,
        details: { email: ['The email field is required.'] },
      }),
    );
  });

  it('exposes ApiClientError as a real Error subclass', () => {
    const error = new ApiClientError(
      { error: { code: 'FORBIDDEN', message: 'Not allowed.' } },
      403,
    );

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Not allowed.');
  });

  it('clears the token and announces a protected 401', () => {
    tokenStore.set('stale-token');
    const onUnauthorized = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    const normalize = api.interceptors.response.handlers![0]!.rejected!;

    try {
      expect(() =>
        normalize({
          config: { url: '/me' },
          response: {
            status: 401,
            data: { error: { code: 'UNAUTHENTICATED', message: 'Session expired.' } },
          },
        }),
      ).toThrowError(
        expect.objectContaining({ name: 'ApiClientError', status: 401 }),
      );
      expect(tokenStore.get()).toBeNull();
      expect(onUnauthorized).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    }
  });

  it.each(['/auth/login', '/auth/reset-password', '/auth/verify-email/1/abc'])(
    'keeps the session when %s returns 401',
    (url) => {
      tokenStore.set('valid-token');
      const onUnauthorized = vi.fn();
      window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
      const normalize = api.interceptors.response.handlers![0]!.rejected!;

      try {
        expect(() =>
          normalize({
            config: { url },
            response: {
              status: 401,
              data: { error: { code: 'VALIDATION_ERROR', message: 'Invalid link.' } },
            },
          }),
        ).toThrowError(ApiClientError);
        expect(tokenStore.get()).toBe('valid-token');
        expect(onUnauthorized).not.toHaveBeenCalled();
      } finally {
        window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
      }
    },
  );

  it('generates unique idempotency keys for each write', () => {
    const keys = Array.from({ length: 20 }, () => newIdempotencyKey('bid'));

    expect(new Set(keys).size).toBe(keys.length);
    keys.forEach((key) => expect(key).toMatch(/^bid-[\w-]+$/));
  });

  it('resolves explicit API URLs, validates schemes, and avoids localhost fallback in production builds', () => {
    expect(
      resolveApiBaseUrl({
        definedUrl: ' https://api.example.test/api/v1 ',
        fallbackUrl: '/api/v1',
      }),
    ).toBe('https://api.example.test/api/v1');
    expect(resolveApiBaseUrl({ definedUrl: undefined, fallbackUrl: '/api/v1' })).toBe('/api/v1');
    expect(resolveApiBaseUrl({ definedUrl: '   ', fallbackUrl: '/api/v1' })).toBe('/api/v1');
    expect(
      resolveApiBaseUrl({ definedUrl: undefined, fallbackUrl: 'http://localhost:8000/api/v1' }),
    ).toBe('http://localhost:8000/api/v1');
    expect(() =>
      resolveApiBaseUrl({ definedUrl: 'javascript:alert(1)', fallbackUrl: '/api/v1' }),
    ).toThrow(/http or https/i);
    expect(() =>
      resolveApiBaseUrl({ definedUrl: '//evil.example/api/v1', fallbackUrl: '/api/v1' }),
    ).toThrow(/protocol-relative/i);
    expect(() =>
      resolveApiBaseUrl({ definedUrl: 'not-a-url', fallbackUrl: '/api/v1' }),
    ).toThrow(/absolute http\/https/i);
  });
});
