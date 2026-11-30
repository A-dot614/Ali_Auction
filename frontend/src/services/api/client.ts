import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ApiErrorBody } from '../../types/api';

const TOKEN_KEY = 'aliauction.token';

/** Emitted when a protected request is rejected with 401 so the UI can drop the stale session. */
export const UNAUTHORIZED_EVENT = 'aliauction:unauthorized';

/** Auth-challenge endpoints are expected to fail with 401 and must not end the session. */
const UNAUTHENTICATED_AUTH_PATH =
  /^\/auth\/(?:login|register|forgot-password|reset-password|verify-email(?:\/|$)|mfa\/verify(?:\/|$))/;

/**
 * Resolves and validates the API base URL. The caller supplies the compile-time
 * fallback so production builds dead-code-eliminate the localhost dev URL.
 */
export function resolveApiBaseUrl({
  definedUrl,
  fallbackUrl,
}: {
  definedUrl?: string;
  fallbackUrl: string;
}): string {
  const trimmed = definedUrl?.trim();

  if (!trimmed) {
    return fallbackUrl;
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      throw new Error('VITE_API_URL must not be a protocol-relative URL.');
    }

    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('VITE_API_URL must be an absolute http/https URL or a root-relative path.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('VITE_API_URL must use the http or https protocol.');
  }

  return trimmed;
}

const baseURL = resolveApiBaseUrl({
  definedUrl: import.meta.env.VITE_API_URL,
  fallbackUrl: import.meta.env.PROD ? '/api/v1' : 'http://localhost:8000/api/v1',
});

function isProtectedRequest(url?: string): boolean {
  if (!url) {
    return true;
  }

  const path = url.split('?')[0] ?? '';
  const authPath = path.includes('/auth/') ? path.slice(path.indexOf('/auth/')) : path;

  return !UNAUTHENTICATED_AUTH_PATH.test(authPath);
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, string[]>;

  constructor(error: ApiErrorBody, status: number) {
    super(error.error.message);
    this.name = 'ApiClientError';
    this.code = error.error.code;
    this.status = status;
    this.details = error.error.details;
  }
}

export const tokenStore = {
  get(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  set(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  },
};

function onRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = tokenStore.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}

function normalizeError(error: AxiosError<ApiErrorBody>): never {
  if (error.response?.status === 401 && isProtectedRequest(error.config?.url)) {
    tokenStore.clear();

    if (typeof window !== 'undefined') {
      // Listeners only clear local state; no request is retried here, so this cannot loop.
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
  }

  if (error.response?.data?.error) {
    throw new ApiClientError(error.response.data, error.response.status);
  }

  if (error.code === 'ECONNABORTED') {
    throw new ApiClientError(
      { error: { code: 'TIMEOUT', message: 'The request timed out. Please try again.' } },
      408,
    );
  }

  throw new ApiClientError(
    { error: { code: 'NETWORK_ERROR', message: 'Unable to reach the server.' } },
    0,
  );
}

export const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(onRequest);
api.interceptors.response.use((response) => response, normalizeError);

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

/** Generate a unique key so retried writes cannot be applied twice. */
export function newIdempotencyKey(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

