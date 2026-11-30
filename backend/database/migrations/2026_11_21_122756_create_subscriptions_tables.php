<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscription_plans', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name', 100);
            $table->bigInteger('price_minor')->default(0);
            $table->string('billing_interval', 20)->default('month');
            $table->unsignedInteger('monthly_listing_limit')->default(5);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('seller_subscriptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('seller_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subscription_plan_id')->constrained()->restrictOnDelete();
            $table->string('status', 32)->default('active');
            $table->string('provider_subscription_id')->nullable();
            $table->timestamp('current_period_end')->nullable();
            $table->timestamps();
            $table->index(['seller_profile_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seller_subscriptions');
        Schema::dropIfExists('subscription_plans');
    }
};
