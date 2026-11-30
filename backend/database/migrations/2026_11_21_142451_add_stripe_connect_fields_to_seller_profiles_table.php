<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('seller_profiles', function (Blueprint $table): void {
            $table->string('stripe_account_id')->nullable()->after('payout_provider_account_id');
            $table->string('stripe_onboarding_status', 32)->default('not_started')->after('stripe_account_id');
            $table->boolean('stripe_charges_enabled')->default(false)->after('stripe_onboarding_status');
            $table->boolean('stripe_payouts_enabled')->default(false)->after('stripe_charges_enabled');
            $table->timestamp('stripe_onboarding_completed_at')->nullable()->after('stripe_payouts_enabled');
        });
    }

    public function down(): void
    {
        Schema::table('seller_profiles', function (Blueprint $table): void {
            $table->dropColumn([
                'stripe_account_id',
                'stripe_onboarding_status',
                'stripe_charges_enabled',
                'stripe_payouts_enabled',
                'stripe_onboarding_completed_at',
            ]);
        });
    }
};
