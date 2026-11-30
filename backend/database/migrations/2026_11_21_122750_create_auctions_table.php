<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auctions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('listing_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status', 32)->default('scheduled');
            $table->char('currency', 3)->default('CAD');
            $table->bigInteger('starting_price_minor');
            $table->bigInteger('reserve_price_minor')->nullable();
            $table->bigInteger('current_price_minor')->default(0);
            $table->bigInteger('bid_increment_minor')->default(100);
            $table->unsignedInteger('extension_count')->default(0);
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');
            $table->foreignId('winning_bid_id')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'ends_at']);
            $table->index(['starts_at', 'ends_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auctions');
    }
};
