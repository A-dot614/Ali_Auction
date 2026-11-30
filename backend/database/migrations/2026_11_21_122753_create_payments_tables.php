<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_transactions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->restrictOnDelete();
            $table->string('provider', 40);
            $table->string('provider_payment_id')->nullable();
            $table->string('status', 32)->default('created');
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('idempotency_key', 160)->unique();
            $table->string('checkout_url')->nullable();
            $table->timestamp('captured_at')->nullable();
            $table->timestamps();
            $table->unique(['provider', 'provider_payment_id']);
            $table->index(['order_id', 'created_at']);
        });

        Schema::create('refunds', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('payment_transaction_id')->constrained()->restrictOnDelete();
            $table->string('provider_refund_id')->nullable();
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->text('reason');
            $table->string('status', 32)->default('pending');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('webhook_events', function (Blueprint $table): void {
            $table->id();
            $table->string('provider', 40);
            $table->string('provider_event_id', 180);
            $table->string('event_type', 120);
            $table->json('payload');
            $table->string('processing_status', 32)->default('received');
            $table->text('last_error')->nullable();
            $table->timestamp('received_at');
            $table->timestamp('processed_at')->nullable();
            $table->unique(['provider', 'provider_event_id']);
            $table->index('processing_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_events');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('payment_transactions');
    }
};
