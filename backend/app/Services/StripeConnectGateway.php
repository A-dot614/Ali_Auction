<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Order;
use App\Models\SellerProfile;
use Illuminate\Support\Facades\Http;

/**
 * Stripe Connect integration using Laravel's HTTP client so no additional
 * Composer dependency is introduced. Credentials are read only from config.
 * All amounts are integer minor units.
 */
final class StripeConnectGateway implements PaymentGateway
{
    public function name(): string
    {
        return 'stripe';
    }

    /**
     * @return array{provider_payment_id: string, provider_payment_intent_id: string|null, checkout_url: string, status: string}
     */
    public function createIntent(Order $order, string $idempotencyKey): array
    {
        $accountId = $order->seller->stripe_account_id;

        if (! is_string($accountId) || $accountId === '') {
            throw new DomainException(
                'The seller has not completed payment onboarding.',
                'SELLER_PAYOUT_ACCOUNT_NOT_CONFIGURED',
                503,
            );
        }

        $commission = app(FeeService::class)->platformCommission(
            $order->hammer_price_minor,
            max(0, $order->subtotal_minor - $order->hammer_price_minor),
        );

        $payload = [
            'mode' => 'payment',
            'client_reference_id' => (string) $order->id,
            'line_items' => [[
                'quantity' => 1,
                'price_data' => [
                    'currency' => strtolower($order->currency),
                    'unit_amount' => $order->total_minor,
                    'product_data' => ['name' => 'AliAuction order '.$order->tracking_reference],
                ],
            ]],
            'payment_intent_data[transfer_data][destination]' => $accountId,
            'payment_intent_data[metadata][order_id]' => (string) $order->id,
            'metadata[order_id]' => (string) $order->id,
            'success_url' => rtrim((string) config('payments.stripe.onboarding_return_url', ''), '/').'/orders/'.$order->id.'?checkout=success',
            'cancel_url' => rtrim((string) config('payments.stripe.onboarding_return_url', ''), '/').'/orders/'.$order->id.'?checkout=cancelled',
        ];

        if ($commission['amount_minor'] > 0) {
            $payload['payment_intent_data[application_fee_amount]'] = $commission['amount_minor'];
        }

        $response = $this->request('POST', '/checkout/sessions', $payload, $idempotencyKey);

        $sessionId = (string) ($response['id'] ?? '');
        $checkoutUrl = (string) ($response['url'] ?? '');
        $paymentIntentValue = $response['payment_intent'] ?? null;
        $paymentIntentId = is_string($paymentIntentValue) ? $paymentIntentValue : '';

        if ($sessionId === '' || $checkoutUrl === '') {
            throw new DomainException('The payment provider returned an invalid response.', 'PAYMENT_PROVIDER_ERROR', 502);
        }

        return [
            'provider_payment_id' => $sessionId,
            'provider_payment_intent_id' => $paymentIntentId !== '' ? $paymentIntentId : null,
            'checkout_url' => $checkoutUrl,
            'status' => 'created',
        ];
    }

    /**
     * @return array{url: string, account_id: string}
     */
    public function createOnboardingLink(SellerProfile $seller): array
    {
        $accountId = $seller->stripe_account_id;

        if (! is_string($accountId) || $accountId === '') {
            $account = $this->request('POST', '/accounts', [
                'type' => 'express',
                'country' => 'CA',
                'email' => $seller->user->email,
                'business_type' => $seller->seller_type === 'business' ? 'company' : 'individual',
                'metadata[seller_profile_id]' => (string) $seller->id,
            ], 'seller-account-'.$seller->id);

            $accountId = (string) ($account['id'] ?? '');

            if ($accountId === '') {
                throw new DomainException('The payment provider returned an invalid account.', 'PAYMENT_PROVIDER_ERROR', 502);
            }

            $seller->update(['stripe_account_id' => $accountId]);
        }

        $link = $this->request('POST', '/account_links', [
            'account' => $accountId,
            'refresh_url' => (string) config('payments.stripe.onboarding_refresh_url'),
            'return_url' => (string) config('payments.stripe.onboarding_return_url'),
            'type' => 'account_onboarding',
        ], 'seller-onboarding-'.$seller->id.'-'.now()->timestamp);

        $url = (string) ($link['url'] ?? '');

        if ($url === '') {
            throw new DomainException('The payment provider returned an invalid onboarding link.', 'PAYMENT_PROVIDER_ERROR', 502);
        }

        return ['url' => $url, 'account_id' => $accountId];
    }

    public function syncAccountStatus(SellerProfile $seller): SellerProfile
    {
        $accountId = $seller->stripe_account_id;

        if (! is_string($accountId) || $accountId === '') {
            return $seller;
        }

        $account = $this->request('GET', '/accounts/'.rawurlencode($accountId), [], null);
        $chargesEnabled = (bool) ($account['charges_enabled'] ?? false);
        $payoutsEnabled = (bool) ($account['payouts_enabled'] ?? false);
        $detailsSubmitted = (bool) ($account['details_submitted'] ?? false);

        $seller->update([
            'stripe_charges_enabled' => $chargesEnabled,
            'stripe_payouts_enabled' => $payoutsEnabled,
            'stripe_onboarding_status' => $chargesEnabled && $payoutsEnabled ? 'complete' : ($detailsSubmitted ? 'in_review' : 'incomplete'),
            'stripe_onboarding_completed_at' => $chargesEnabled && $payoutsEnabled ? now() : null,
        ]);

        return $seller->fresh();
    }

    /**
     * @return array{id: string, status: string}
     */
    public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
    {
        $response = $this->request('POST', '/refunds', [
            'payment_intent' => $providerPaymentId,
            'amount' => $amountMinor,
            'reason' => 'requested_by_customer',
        ], $idempotencyKey);

        return [
            'id' => (string) ($response['id'] ?? ''),
            'status' => (string) ($response['status'] ?? 'pending'),
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    private function request(string $method, string $path, array $payload, ?string $idempotencyKey): array
    {
        $key = config('payments.stripe.key');

        if (! is_string($key) || $key === '') {
            throw new DomainException('Stripe credentials are not configured.', 'PAYMENT_PROVIDER_NOT_CONFIGURED', 503);
        }

        $request = Http::withToken($key)
            ->acceptJson()
            ->asForm()
            ->timeout(15)
            ->retry(2, 250);

        if ($idempotencyKey !== null) {
            $request = $request->withHeader('Idempotency-Key', $idempotencyKey);
        }

        $apiVersion = config('payments.stripe.api_version');

        if (is_string($apiVersion) && $apiVersion !== '') {
            $request = $request->withHeader('Stripe-Version', $apiVersion);
        }

        $response = $method === 'GET'
            ? $request->get((string) config('payments.stripe.api_base').$path)
            : $request->post((string) config('payments.stripe.api_base').$path, $payload);

        if ($response->failed()) {
            throw new DomainException(
                'The payment provider rejected the request (HTTP '.$response->status().').',
                'PAYMENT_PROVIDER_ERROR',
                502,
            );
        }

        return $response->json() ?? [];
    }
}
