<?php

namespace App\Providers;

use App\Models\User;
use App\Services\DemoPaymentGateway;
use App\Services\PaymentGateway;
use App\Services\StripeConnectGateway;
use App\Services\UnconfiguredPaymentGateway;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(PaymentGateway::class, function (): PaymentGateway {
            if (config('payments.gateway') === 'stripe' && config('payments.stripe.key')) {
                return $this->app->make(StripeConnectGateway::class);
            }

            if (config('payments.gateway') === 'demo' && ! app()->isProduction()) {
                return $this->app->make(DemoPaymentGateway::class);
            }

            return $this->app->make(UnconfiguredPaymentGateway::class);
        });
    }

    public function boot(): void
    {
        Gate::before(function (User $user, string $ability): ?bool {
            return $user->hasPermission($ability) ? true : null;
        });

        // Key bid limits by account when authenticated and by IP as a second
        // ceiling so a single shared network cannot exhaust the whole limit.
        RateLimiter::for('bidding', fn (Request $request): array => [
            Limit::perMinute(30)->by('user:'.($request->user()?->id ?? $request->ip())),
            Limit::perMinute(90)->by('ip:'.$request->ip()),
        ]);

        // The login key is a one-way account/IP fingerprint: it links attempts
        // without storing a raw email address in the cache key. The IP ceiling
        // remains as a second, independent limit.
        RateLimiter::for('login', function (Request $request): array {
            $email = $request->input('email');
            $emailFingerprint = sha1(is_string($email) ? mb_strtolower($email) : '');

            return [
                Limit::perMinute(5)->by('login:'.$emailFingerprint.'|'.hash('sha256', (string) $request->ip())),
                Limit::perMinute(6)->by('login:ip:'.hash('sha256', (string) $request->ip())),
            ];
        });

        RateLimiter::for('mfa', fn (Request $request): array => [
            Limit::perMinute(10)->by('mfa:'.($request->user()?->id ?? hash('sha256', (string) $request->ip()))),
            Limit::perMinute(30)->by('mfa:ip:'.hash('sha256', (string) $request->ip())),
        ]);

        RateLimiter::for('checkout', fn (Request $request): Limit => Limit::perMinute(10)->by('user:'.($request->user()?->id ?? $request->ip())));

        RateLimiter::for('webhooks', fn (Request $request): Limit => Limit::perMinute(120)->by($request->ip()));

        RateLimiter::for('assistant', fn (Request $request): array => [
            Limit::perMinute(20)->by('assistant:'.($request->user('sanctum')?->id ?? 'ip:'.$request->ip())),
            Limit::perMinute(60)->by('assistant:ip:'.$request->ip()),
        ]);

        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }
    }
}
