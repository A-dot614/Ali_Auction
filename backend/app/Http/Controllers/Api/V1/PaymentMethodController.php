<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentMethodController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $methods = $request->user()->paymentMethods()
            ->orderByDesc('is_default')
            ->orderByDesc('created_at')
            ->get();

        return ApiResponse::data($methods->map(fn (PaymentMethod $method): array => $this->payload($method))->all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'card_number' => ['required', 'string', 'regex:/^[0-9 ]{13,23}$/'],
            'exp_month' => ['required', 'integer', 'between:1,12'],
            'exp_year' => ['required', 'integer', 'between:'.now()->year.',2100'],
            'cvc' => ['required', 'string', 'regex:/^[0-9]{3,4}$/'],
            'holder_name' => ['required', 'string', 'max:120'],
            'billing_postal' => ['nullable', 'string', 'max:16'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $number = preg_replace('/\D/', '', $data['card_number']);
        $expires = \Illuminate\Support\Carbon::create((int) $data['exp_year'], (int) $data['exp_month'], 1)->endOfMonth();

        if ($number === null || strlen($number) < 13 || $expires->isPast()) {
            throw DomainException::unprocessable('The card details are invalid or expired.', 'INVALID_CARD');
        }

        // The demo gateway only needs a safe stand-in for a payment token. Full
        // PANs are never persisted; production uses Stripe.js tokens instead.
        $method = new PaymentMethod([
            'user_id' => $request->user()->id,
            'brand' => $this->detectBrand($number),
            'last4' => substr($number, -4),
            'exp_month' => (int) $data['exp_month'],
            'exp_year' => (int) $data['exp_year'],
            'holder_name' => $data['holder_name'],
            'billing_postal' => $data['billing_postal'] ?? null,
            'token' => 'pm_demo_'.Str::random(24),
        ]);

        $method->is_default = (bool) ($data['is_default'] ?? false)
            || $request->user()->paymentMethods()->count() === 0;
        $method->save();

        if ($method->is_default) {
            $this->makeDefault($request->user()->id, $method->id);
        }

        return ApiResponse::data($this->payload($method->fresh()), [], 201);
    }

    public function update(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $this->authorizeOwner($request, $paymentMethod);

        $data = $request->validate([
            'exp_month' => ['sometimes', 'integer', 'between:1,12'],
            'exp_year' => ['sometimes', 'integer', 'between:'.now()->year.',2100'],
            'holder_name' => ['sometimes', 'string', 'max:120'],
            'billing_postal' => ['sometimes', 'nullable', 'string', 'max:16'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $paymentMethod->fill(array_filter($data, fn ($value) => $value !== null));
        $paymentMethod->save();

        if (($data['is_default'] ?? false) === true) {
            $this->makeDefault($request->user()->id, $paymentMethod->id);
        }

        return ApiResponse::data($this->payload($paymentMethod->fresh()));
    }

    public function destroy(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $this->authorizeOwner($request, $paymentMethod);
        $wasDefault = $paymentMethod->is_default;
        $paymentMethod->delete();

        if ($wasDefault) {
            $next = $request->user()->paymentMethods()->orderByDesc('created_at')->first();
            $next?->update(['is_default' => true]);
        }

        return ApiResponse::message('Payment method removed.');
    }

    public function setDefault(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $this->authorizeOwner($request, $paymentMethod);
        $this->makeDefault($request->user()->id, $paymentMethod->id);

        return ApiResponse::data($this->payload($paymentMethod->fresh()));
    }

    private function makeDefault(int $userId, int $methodId): void
    {
        PaymentMethod::where('user_id', $userId)->update(['is_default' => false]);
        PaymentMethod::whereKey($methodId)->update(['is_default' => true]);
    }

    private function authorizeOwner(Request $request, PaymentMethod $paymentMethod): void
    {
        if ($paymentMethod->user_id !== $request->user()->id) {
            throw DomainException::forbidden('You do not own this payment method.', 'FORBIDDEN');
        }
    }

    private function detectBrand(string $number): string
    {
        return match (true) {
            str_starts_with($number, '4') => 'visa',
            preg_match('/^5[1-5]/', $number) === 1 => 'mastercard',
            preg_match('/^3[47]/', $number) === 1 => 'amex',
            str_starts_with($number, '6') => 'discover',
            default => 'card',
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(PaymentMethod $method): array
    {
        return [
            'id' => $method->id,
            'brand' => $method->brand,
            'last4' => $method->last4,
            'exp_month' => $method->exp_month,
            'exp_year' => $method->exp_year,
            'holder_name' => $method->holder_name,
            'billing_postal' => $method->billing_postal,
            'is_default' => $method->is_default,
            'label' => $method->label(),
            'created_at' => $method->created_at?->toIso8601String(),
        ];
    }
}
