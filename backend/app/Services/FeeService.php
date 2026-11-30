<?php

namespace App\Services;

final class FeeService
{
    private function rulesApproved(): bool
    {
        return (bool) \App\Models\PlatformSetting::get('fees.rules_approved', config('auction.fees.rules_approved'));
    }

    private function basisPoints(string $key, int $default): int
    {
        return (int) \App\Models\PlatformSetting::get($key, $default);
    }

    /**
     * Integer basis-point calculation with half-up rounding. No floating point
     * arithmetic is used for money.
     */
    public function calculateMinor(int $baseMinor, int $basisPoints): int
    {
        if ($baseMinor <= 0 || $basisPoints <= 0) {
            return 0;
        }

        return intdiv(($baseMinor * $basisPoints) + 5000, 10000);
    }

    public function buyerPremiumMinor(int $subtotalMinor): int
    {
        if (! $this->rulesApproved()) {
            return 0;
        }

        return $this->calculateMinor(
            $subtotalMinor,
            $this->basisPoints('fees.buyer_premium_basis_points', (int) config('auction.fees.buyer_premium_basis_points', 0)),
        );
    }

    /**
     * @return array{amount_minor: int, base_minor: int, basis_points: int, status: string}
     */
    public function platformCommission(int $hammerMinor, int $shippingMinor): array
    {
        $basisPoints = $this->basisPoints('fees.commission_basis_points', (int) config('auction.fees.commission_basis_points', 0));
        $payer = (string) \App\Models\PlatformSetting::get('fees.commission_payer', config('auction.fees.commission_payer', ''));
        $approved = $this->rulesApproved();

        if (! $approved || $basisPoints <= 0 || $payer === '') {
            return [
                'amount_minor' => 0,
                'base_minor' => 0,
                'basis_points' => 0,
                'status' => 'not_applicable',
            ];
        }

        $base = \App\Models\PlatformSetting::get('fees.commission_base', config('auction.fees.commission_base')) === 'subtotal'
            ? $hammerMinor + $shippingMinor
            : $hammerMinor;

        return [
            'amount_minor' => $this->calculateMinor($base, $basisPoints),
            'base_minor' => $base,
            'basis_points' => $basisPoints,
            'status' => 'calculated_unapproved_payout',
        ];
    }
}
