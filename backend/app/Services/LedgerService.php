<?php

namespace App\Services;

use App\Models\FinancialTransaction;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\PlatformCommission;
use App\Models\SellerPayout;

class LedgerService
{
    public function __construct(private readonly FeeService $fees) {}

    /**
     * @param  array<string, mixed>  $metadata
     */
    public function record(
        Order $order,
        string $aggregateType,
        string $aggregateId,
        string $transactionType,
        string $direction,
        int $amountMinor,
        string $description,
        string $provider = 'internal',
        ?string $providerTransactionId = null,
        array $metadata = [],
    ): FinancialTransaction {
        return FinancialTransaction::firstOrCreate(
            [
                'provider' => $provider,
                'provider_transaction_id' => $providerTransactionId,
                'transaction_type' => $transactionType,
            ],
            [
                'order_id' => $order->id,
                'aggregate_type' => $aggregateType,
                'aggregate_id' => $aggregateId,
                'direction' => $direction,
                'amount_minor' => $amountMinor,
                'currency' => $order->currency,
                'description' => $description,
                'metadata' => $metadata,
                'recorded_at' => now(),
            ],
        );
    }

    public function recordCommission(Order $order): PlatformCommission
    {
        $commission = $this->fees->platformCommission($order->hammer_price_minor, max(0, $order->subtotal_minor - $order->hammer_price_minor));

        return PlatformCommission::firstOrCreate(
            ['order_id' => $order->id],
            [
                'calculation_base_minor' => $commission['base_minor'],
                'rate_basis_points' => $commission['basis_points'],
                'amount_minor' => $commission['amount_minor'],
                'currency' => $order->currency,
                'status' => $commission['status'],
            ],
        );
    }

    public function recordCapture(PaymentTransaction $payment): FinancialTransaction
    {
        $entry = $this->record(
            $payment->order,
            'payment',
            (string) $payment->id,
            'payment_capture',
            'credit',
            $payment->amount_minor,
            'Verified payment capture',
            $payment->provider,
            $payment->provider_payment_id,
            ['captured_at' => $payment->captured_at?->toIso8601String()],
        );

        $this->recordCommission($payment->order);
        $this->recordPayout($payment);

        return $entry;
    }

    public function recordPayout(PaymentTransaction $payment): SellerPayout
    {
        $order = $payment->order;
        $commission = PlatformCommission::where('order_id', $order->id)->first();
        $payoutAmount = max(0, $order->hammer_price_minor - ($commission?->amount_minor ?? 0));

        $payout = SellerPayout::firstOrCreate(
            ['order_id' => $order->id],
            [
                'seller_id' => $order->seller_id,
                'payment_transaction_id' => $payment->id,
                'amount_minor' => $payoutAmount,
                'currency' => $order->currency,
                'provider' => $payment->provider,
                'status' => 'pending_approval',
            ],
        );

        $this->record(
            $order,
            'seller_payout',
            (string) $payout->id,
            'seller_payout_pending',
            'debit',
            $payoutAmount,
            'Seller payout recorded; release requires approval',
            $payment->provider,
            'payout-pending-'.$order->id,
        );

        return $payout;
    }

    public function recordRefund(PaymentTransaction $payment, int $amountMinor, string $reason, ?string $providerRefundId): FinancialTransaction
    {
        return $this->record(
            $payment->order,
            'refund',
            (string) $payment->id,
            'refund',
            'debit',
            $amountMinor,
            $reason,
            $payment->provider,
            $providerRefundId,
            ['payment_transaction_id' => $payment->id],
        );
    }
}
