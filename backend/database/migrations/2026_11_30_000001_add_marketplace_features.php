<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_methods', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('brand', 32)->default('card');
            $table->char('last4', 4);
            $table->unsignedTinyInteger('exp_month');
            $table->unsignedSmallInteger('exp_year');
            $table->string('holder_name', 120)->nullable();
            $table->string('billing_postal', 16)->nullable();
            $table->string('token', 64)->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'is_default']);
        });

        Schema::table('payment_transactions', function (Blueprint $table): void {
            $table->foreignId('payment_method_id')->nullable()->after('order_id')
                ->constrained('payment_methods')->nullOnDelete();
        });

        Schema::create('offers', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('buyer_user_id')->constrained('users')->cascadeOnDelete();
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('status', 20)->default('pending');
            $table->text('message')->nullable();
            $table->bigInteger('counter_amount_minor')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('responded_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->timestamps();

            $table->index(['auction_id', 'status']);
            $table->index(['buyer_user_id', 'created_at']);
        });

        Schema::create('conversations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('listing_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('auction_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('buyer_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('seller_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('subject', 200)->nullable();
            $table->timestamp('last_message_at')->nullable();
            $table->timestamps();

            $table->index(['buyer_user_id', 'last_message_at']);
            $table->index(['seller_user_id', 'last_message_at']);
        });

        Schema::create('messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_user_id')->constrained('users')->cascadeOnDelete();
            $table->text('body');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['conversation_id', 'created_at']);
        });

        Schema::create('saved_searches', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120);
            $table->json('query');
            $table->boolean('notify')->default(true);
            $table->timestamp('last_notified_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('seller_feedbacks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('seller_id')->constrained('seller_profiles')->cascadeOnDelete();
            $table->foreignId('buyer_user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->text('comment')->nullable();
            $table->timestamps();

            $table->index(['seller_id', 'created_at']);
        });

        Schema::create('platform_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('key', 80)->unique();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        Schema::create('coupons', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('type', 16)->default('percent');
            $table->unsignedInteger('value');
            $table->bigInteger('min_order_minor')->default(0);
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('uses')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('listings', function (Blueprint $table): void {
            $table->boolean('returns_accepted')->default(false)->after('pickup_available');
            $table->unsignedSmallInteger('return_days')->default(30)->after('returns_accepted');
            $table->text('return_policy')->nullable()->after('return_days');
            $table->string('shipping_service', 80)->nullable()->after('return_policy');
            $table->unsignedSmallInteger('shipping_days')->nullable()->after('shipping_service');
        });

        Schema::table('auctions', function (Blueprint $table): void {
            $table->bigInteger('buy_now_price_minor')->nullable()->after('reserve_price_minor');
            $table->boolean('allow_offers')->default(true)->after('buy_now_price_minor');
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->bigInteger('discount_minor')->default(0)->after('subtotal_minor');
            $table->string('coupon_code', 40)->nullable()->after('discount_minor');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn(['discount_minor', 'coupon_code']);
        });

        Schema::table('auctions', function (Blueprint $table): void {
            $table->dropColumn(['buy_now_price_minor', 'allow_offers']);
        });

        Schema::table('listings', function (Blueprint $table): void {
            $table->dropColumn(['returns_accepted', 'return_days', 'return_policy', 'shipping_service', 'shipping_days']);
        });

        Schema::dropIfExists('coupons');
        Schema::dropIfExists('platform_settings');
        Schema::dropIfExists('seller_feedbacks');
        Schema::dropIfExists('saved_searches');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('conversations');
        Schema::dropIfExists('offers');

        Schema::table('payment_transactions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('payment_method_id');
        });

        Schema::dropIfExists('payment_methods');
    }
};
