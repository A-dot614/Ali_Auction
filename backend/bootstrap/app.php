<?php

use App\Exceptions\DomainException as AppDomainException;
use App\Http\Middleware\AddRequestId;
use App\Http\Middleware\AddSecurityHeaders;
use App\Http\Middleware\EnsureActiveAccount;
use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\TrustedProxyList;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Context;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

// Wildcard proxy trust is deliberately unsupported: an invalid or broad value
// is ignored rather than trusting every client behind a forwarded header.
$configuredTrustedProxies = env('TRUSTED_PROXIES', '');
$trustedProxies = TrustedProxyList::parse(is_string($configuredTrustedProxies) ? $configuredTrustedProxies : null);
$forwardedHeaders = Request::HEADER_FORWARDED
    | Request::HEADER_X_FORWARDED_FOR
    | Request::HEADER_X_FORWARDED_HOST
    | Request::HEADER_X_FORWARDED_PORT
    | Request::HEADER_X_FORWARDED_PROTO
    | Request::HEADER_X_FORWARDED_PREFIX;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api/v1',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) use ($trustedProxies, $forwardedHeaders): void {
        $middleware->trustProxies($trustedProxies, $forwardedHeaders);

        $middleware->api(prepend: [
            AddRequestId::class,
            AddSecurityHeaders::class,
        ]);
        $middleware->alias([
            'role' => EnsureRole::class,
            'active' => EnsureActiveAccount::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $meta = fn (): array => ['request_id' => Context::get('request_id')];

        $exceptions->render(function (AppDomainException $exception, Request $request) use ($meta) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return response()->json([
                'error' => [
                    'code' => $exception->errorCode,
                    'message' => $exception->getMessage(),
                    'details' => $exception->details,
                ],
                'meta' => $meta(),
            ], $exception->statusCode);
        });

        $exceptions->render(function (ValidationException $exception, Request $request) use ($meta) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return response()->json([
                'error' => [
                    'code' => 'VALIDATION_ERROR',
                    'message' => 'The given data was invalid.',
                    'details' => $exception->errors(),
                ],
                'meta' => $meta(),
            ], 422);
        });

        $exceptions->render(function (AuthenticationException $exception, Request $request) use ($meta) {
            if (! $request->is('api/*')) {
                return null;
            }

            return response()->json([
                'error' => [
                    'code' => 'UNAUTHENTICATED',
                    'message' => 'Authentication is required.',
                    'details' => [],
                ],
                'meta' => $meta(),
            ], 401);
        });

        $exceptions->render(function (AuthorizationException $exception, Request $request) use ($meta) {
            if (! $request->is('api/*')) {
                return null;
            }

            return response()->json([
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'You are not authorized to perform this action.',
                    'details' => [],
                ],
                'meta' => $meta(),
            ], 403);
        });

        // Missing resources keep the same envelope in every environment so the
        // web and Flutter clients never have to parse framework debug output.
        $exceptions->render(function (NotFoundHttpException $exception, Request $request) use ($meta) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return response()->json([
                'error' => [
                    'code' => 'NOT_FOUND',
                    'message' => 'Resource not found.',
                    'details' => [],
                ],
                'meta' => $meta(),
            ], 404);
        });

        $exceptions->render(function (Throwable $exception, Request $request) use ($meta) {
            if (! $request->is('api/*') || app()->environment('local', 'testing')) {
                return null;
            }

            $status = $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;

            return response()->json([
                'error' => [
                    'code' => $status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR',
                    'message' => $status === 404 ? 'Resource not found.' : 'An unexpected error occurred.',
                    'details' => [],
                ],
                'meta' => $meta(),
            ], $status);
        });
    })->create();
