<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_transactions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('aggregate_type', 32);
            $table->string('aggregate_id', 64);
            $table->string('transaction_type', 48);
            $table->string('direction', 8);
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('provider', 40)->default('internal');
            $table->string('provider_transaction_id')->nullable();
            $table->string('description', 200);
            $table->json('metadata')->nullable();
            $table->timestamp('recorded_at');

            $table->unique(['provider', 'provider_transaction_id', 'transaction_type'], 'financial_tx_provider_unique');
            $table->index(['order_id', 'recorded_at']);
            $table->index(['aggregate_type', 'aggregate_id']);
        });

        Schema::create('platform_commissions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->restrictOnDelete();
            $table->bigInteger('calculation_base_minor');
            $table->unsignedInteger('rate_basis_points');
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('status', 32)->default('not_applicable');
            $table->timestamps();
        });

        Schema::create('seller_payouts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignId('seller_id')->constrained('seller_profiles')->restrictOnDelete();
            $table->foreignId('payment_transaction_id')->nullable()->constrained()->restrictOnDelete();
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('provider', 40)->default('unconfigured');
            $table->string('provider_payout_id')->nullable();
            $table->string('status', 32)->default('pending_approval');
            $table->timestamp('released_at')->nullable();
            $table->timestamps();

            $table->unique(['provider', 'provider_payout_id'], 'seller_payout_provider_unique');
        });

        // The ledger is append-only. The application also refuses updates/deletes;
        // this trigger closes the gap for direct database access.
        if (DB::getDriverName() === 'pgsql') {
            DB::statement(<<<'SQL'
                CREATE OR REPLACE FUNCTION prevent_financial_ledger_mutation() RETURNS trigger AS $$
                BEGIN
                    RAISE EXCEPTION 'financial_transactions is append-only';
                END;
                $$ LANGUAGE plpgsql
            SQL);

            DB::statement('DROP TRIGGER IF EXISTS financial_transactions_immutable ON financial_transactions');

            DB::statement(<<<'SQL'
                CREATE TRIGGER financial_transactions_immutable
                BEFORE UPDATE OR DELETE ON financial_transactions
                FOR EACH ROW EXECUTE FUNCTION prevent_financial_ledger_mutation()
            SQL);
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('DROP TRIGGER IF EXISTS financial_transactions_immutable ON financial_transactions');
            DB::statement('DROP FUNCTION IF EXISTS prevent_financial_ledger_mutation()');
        }

        Schema::dropIfExists('seller_payouts');
        Schema::dropIfExists('platform_commissions');
        Schema::dropIfExists('financial_transactions');
    }
};
