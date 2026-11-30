<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bids', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bidder_user_id')->constrained('users')->restrictOnDelete();
            $table->bigInteger('amount_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('bid_type', 16)->default('manual');
            $table->string('request_id', 120)->unique();
            $table->timestamp('accepted_at');
            $table->index(['auction_id', 'accepted_at']);
            $table->index(['auction_id', 'amount_minor']);
            $table->index(['bidder_user_id', 'accepted_at']);
        });

        Schema::create('watchlist_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'auction_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('watchlist_items');
        Schema::dropIfExists('bids');
    }
};
