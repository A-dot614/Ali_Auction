<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Add nonnegative CHECK constraints on PostgreSQL only when existing rows
     * already satisfy them. SQLite lacks ALTER TABLE ADD CONSTRAINT support, so
     * it is intentionally left untouched.
     */
    public function up(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement(<<<'SQL'
            DO $$
            DECLARE
                moneyColumns text[][] := ARRAY[
                    ARRAY['payment_transactions', 'payment_transactions_amount_nonnegative', 'amount_minor'],
                    ARRAY['refunds', 'refunds_amount_nonnegative', 'amount_minor'],
                    ARRAY['financial_transactions', 'financial_transactions_amount_nonnegative', 'amount_minor'],
                    ARRAY['platform_commissions', 'platform_commissions_base_nonnegative', 'calculation_base_minor'],
                    ARRAY['platform_commissions', 'platform_commissions_amount_nonnegative', 'amount_minor'],
                    ARRAY['seller_payouts', 'seller_payouts_amount_nonnegative', 'amount_minor']
                ];
                target text[];
                hasNegative boolean;
            BEGIN
                FOREACH target SLICE 1 IN ARRAY moneyColumns LOOP
                    IF to_regclass(target[1]) IS NULL THEN
                        CONTINUE;
                    END IF;

                    IF EXISTS (
                        SELECT 1 FROM pg_constraint
                        WHERE conname = target[2] AND conrelid = target[1]::regclass
                    ) THEN
                        CONTINUE;
                    END IF;

                    EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I WHERE %I < 0)', target[1], target[3])
                        INTO hasNegative;

                    IF hasNegative THEN
                        RAISE NOTICE 'Skipped %: existing negative values found in %.%', target[2], target[1], target[3];
                    ELSE
                        EXECUTE format(
                            'ALTER TABLE %I ADD CONSTRAINT %I CHECK (%I >= 0)',
                            target[1], target[2], target[3]
                        );
                    END IF;
                END LOOP;
            END
            $$;
        SQL);
    }

    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement(<<<'SQL'
            DO $$
            DECLARE
                moneyColumns text[][] := ARRAY[
                    ARRAY['payment_transactions', 'payment_transactions_amount_nonnegative'],
                    ARRAY['refunds', 'refunds_amount_nonnegative'],
                    ARRAY['financial_transactions', 'financial_transactions_amount_nonnegative'],
                    ARRAY['platform_commissions', 'platform_commissions_base_nonnegative'],
                    ARRAY['platform_commissions', 'platform_commissions_amount_nonnegative'],
                    ARRAY['seller_payouts', 'seller_payouts_amount_nonnegative']
                ];
                target text[];
            BEGIN
                FOREACH target SLICE 1 IN ARRAY moneyColumns LOOP
                    IF to_regclass(target[1]) IS NOT NULL THEN
                        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', target[1], target[2]);
                    END IF;
                END LOOP;
            END
            $$;
        SQL);
    }
};
