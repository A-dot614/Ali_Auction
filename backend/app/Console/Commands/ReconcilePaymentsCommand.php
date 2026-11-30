<?php

namespace App\Console\Commands;

use App\Models\FinancialTransaction;
use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('payments:reconcile')]
#[Description('Reports inconsistencies between orders, payments and the append-only financial ledger.')]
class ReconcilePaymentsCommand extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        /** @var list<array{order_id: int, issue: string, detail: string}> $issues */
        $issues = [];

        Order::query()
            ->select('id', 'total_minor', 'payment_status', 'currency')
            ->chunkById(200, function ($orders) use (&$issues): void {
                foreach ($orders as $order) {
                    /** @var Order $order */
                    $captured = PaymentTransaction::where('order_id', $order->id)
                        ->where('status', 'captured')
                        ->get();

                    if ($order->payment_status === 'paid' && $captured->isEmpty()) {
                        $issues[] = [
                            'order_id' => $order->id,
                            'issue' => 'paid_without_capture',
                            'detail' => 'Order is paid but no captured payment exists.',
                        ];
                    }

                    if ($order->payment_status !== 'paid' && $captured->isNotEmpty()) {
                        $issues[] = [
                            'order_id' => $order->id,
                            'issue' => 'capture_without_paid_order',
                            'detail' => 'A captured payment exists but the order is not paid.',
                        ];
                    }

                    foreach ($captured as $payment) {
                        if ($payment->amount_minor !== $order->total_minor || $payment->currency !== $order->currency) {
                            $issues[] = [
                                'order_id' => $order->id,
                                'issue' => 'amount_mismatch',
                                'detail' => "Payment {$payment->id} does not match the order total/currency.",
                            ];
                        }

                        $ledgerEntry = FinancialTransaction::where('order_id', $order->id)
                            ->where('transaction_type', 'payment_capture')
                            ->where('provider_transaction_id', $payment->provider_payment_id)
                            ->first();

                        if ($ledgerEntry === null) {
                            $issues[] = [
                                'order_id' => $order->id,
                                'issue' => 'missing_ledger_entry',
                                'detail' => "Payment {$payment->id} has no matching ledger entry.",
                            ];
                        }
                    }
                }
            });

        if ($issues === []) {
            $this->components->info('Payment reconciliation found no inconsistencies.');

            return self::SUCCESS;
        }

        $this->components->warn(sprintf('Payment reconciliation found %d issue(s):', count($issues)));
        $this->table(['Order ID', 'Issue', 'Detail'], $issues);

        return self::FAILURE;
    }
}
