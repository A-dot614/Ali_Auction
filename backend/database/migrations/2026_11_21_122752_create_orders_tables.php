<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('auction_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignId('buyer_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('seller_id')->constrained('seller_profiles')->restrictOnDelete();
            $table->string('status', 32)->default('awaiting_payment');
            $table->string('payment_status', 32)->default('unpaid');
            $table->string('shipping_status', 32)->default('not_required');
            $table->char('currency', 3)->default('CAD');
            $table->bigInteger('hammer_price_minor');
            $table->bigInteger('subtotal_minor');
            $table->bigInteger('total_minor');
            $table->string('tracking_reference', 40)->unique();
            $table->json('shipping_address_snapshot')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['buyer_user_id', 'created_at']);
            $table->index(['seller_id', 'created_at']);
            $table->index('status');
        });

        Schema::create('order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('listing_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title_snapshot', 220);
            $table->bigInteger('unit_price_minor');
            $table->unsignedInteger('quantity')->default(1);
            $table->timestamps();
        });

        Schema::create('order_fee_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('fee_code', 60);
            $table->string('description', 200);
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->timestamp('created_at')->nullable();
            $table->index('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_fee_lines');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
