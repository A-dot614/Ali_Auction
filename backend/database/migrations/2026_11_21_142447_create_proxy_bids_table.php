<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proxy_bids', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('auction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bidder_user_id')->constrained('users')->restrictOnDelete();
            $table->bigInteger('maximum_minor');
            $table->char('currency', 3)->default('CAD');
            $table->string('status', 24)->default('active');
            $table->string('request_id', 120)->unique();
            $table->timestamp('accepted_at');
            $table->timestamps();

            // One confidential maximum per bidder per auction; the row is updated
            // when the bidder raises or replaces their maximum.
            $table->unique(['auction_id', 'bidder_user_id']);
            $table->index(['auction_id', 'maximum_minor']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proxy_bids');
    }
};
