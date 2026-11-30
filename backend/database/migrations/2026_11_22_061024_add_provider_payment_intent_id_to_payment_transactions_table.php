<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_transactions', function (Blueprint $table): void {
            $table->string('provider_payment_intent_id')->nullable()->after('provider_payment_id');
            $table->index('provider_payment_intent_id', 'payment_tx_provider_intent_index');
        });
    }

    public function down(): void
    {
        Schema::table('payment_transactions', function (Blueprint $table): void {
            $table->dropIndex('payment_tx_provider_intent_index');
            $table->dropColumn('provider_payment_intent_id');
        });
    }
};
