<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreSellerProfileRequest;
use App\Http\Resources\Api\V1\SellerProfileResource;
use App\Models\SellerProfile;
use App\Services\SellerService;
use App\Services\StripeConnectGateway;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerProfileController extends Controller
{
    public function __construct(private readonly SellerService $sellers) {}

    public function show(Request $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::notFound('No seller profile found.', 'SELLER_PROFILE_NOT_FOUND');
        }

        return ApiResponse::data(new SellerProfileResource($seller->load('user.profile')));
    }

    public function publicShow(SellerProfile $seller): JsonResponse
    {
        return ApiResponse::data(new SellerProfileResource($seller->load('user.profile')));
    }

    public function store(StoreSellerProfileRequest $request): JsonResponse
    {
        $seller = $this->sellers->register($request->user(), $request->validated());

        return ApiResponse::data(new SellerProfileResource($seller), [], 201);
    }

    public function update(Request $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::notFound('No seller profile found.', 'SELLER_PROFILE_NOT_FOUND');
        }

        $this->authorize('update', $seller);

        $data = $request->validate([
            'store_name' => ['sometimes', 'string', 'max:160'],
            'description' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'legal_name' => ['sometimes', 'nullable', 'string', 'max:160'],
        ]);

        return ApiResponse::data(new SellerProfileResource($this->sellers->update($seller, $data)));
    }

    public function payoutAccount(Request $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::notFound('No seller profile found.', 'SELLER_PROFILE_NOT_FOUND');
        }

        $gateway = config('payments.gateway');

        return ApiResponse::data([
            'provider' => $gateway,
            'onboarding_status' => $seller->stripe_onboarding_status,
            'charges_enabled' => (bool) $seller->stripe_charges_enabled,
            'payouts_enabled' => (bool) $seller->stripe_payouts_enabled,
            'onboarding_completed_at' => $seller->stripe_onboarding_completed_at?->toIso8601String(),
            'configured' => is_string($seller->stripe_account_id) && $seller->stripe_account_id !== '',
            'payout_release_approved' => (bool) config('payments.payout_release_approved'),
        ]);
    }

    public function startPayoutOnboarding(Request $request): JsonResponse
    {
        if (config('payments.gateway') !== 'stripe' || ! config('payments.stripe.key')) {
            throw new DomainException(
                'Stripe Connect is not configured for this deployment.',
                'PAYMENT_PROVIDER_NOT_CONFIGURED',
                503,
            );
        }

        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::notFound('No seller profile found.', 'SELLER_PROFILE_NOT_FOUND');
        }

        $this->authorize('update', $seller);

        /** @var array{url: string, account_id: string} $link */
        $link = app(StripeConnectGateway::class)->createOnboardingLink($seller);

        return ApiResponse::data(['onboarding_url' => $link['url']], [], 201);
    }
}
