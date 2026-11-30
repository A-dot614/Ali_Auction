<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Coupon;
use App\Models\Order;

class CouponService
{
    public function validate(string $code, int $subtotalMinor): Coupon
    {
        $coupon = Coupon::active()->where('code', mb_strtoupper(trim($code)))->first();

        if ($coupon === null) {
            throw DomainException::unprocessable('This coupon code is not valid.', 'INVALID_COUPON');
        }

        if ($coupon->max_uses !== null && $coupon->uses >= $coupon->max_uses) {
            throw DomainException::conflict('This coupon has reached its usage limit.', 'COUPON_EXHAUSTED');
        }

        if ($subtotalMinor < $coupon->min_order_minor) {
            throw DomainException::unprocessable('This order does not meet the coupon minimum.', 'COUPON_MINIMUM_NOT_MET');
        }

        return $coupon;
    }

    public function apply(Order $order, string $code): Order
    {
        if ($order->coupon_code !== null || $order->discount_minor > 0) {
            return $order;
        }

        $coupon = $this->validate($code, (int) $order->subtotal_minor);
        $discount = min($coupon->discountFor((int) $order->subtotal_minor), (int) $order->total_minor);

        if ($discount <= 0) {
            throw DomainException::unprocessable('This coupon has no value for this order.', 'COUPON_NO_VALUE');
        }

        $order->forceFill([
            'discount_minor' => $discount,
            'coupon_code' => $coupon->code,
            'total_minor' => (int) $order->total_minor - $discount,
        ])->save();

        $coupon->increment('uses');

        return $order->refresh();
    }
}
