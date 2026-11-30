<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('display_name', 120);
            $table->string('avatar_path')->nullable();
            $table->text('bio')->nullable();
            $table->string('province_code', 4)->nullable();
            $table->timestamps();
        });

        Schema::create('seller_profiles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('seller_type', 32)->default('individual');
            $table->string('legal_name', 160)->nullable();
            $table->string('store_name', 160);
            $table->string('store_slug', 180)->unique();
            $table->string('verification_status', 32)->default('not_submitted');
            $table->text('description')->nullable();
            $table->string('payout_provider_account_id')->nullable();
            $table->string('status', 32)->default('active');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seller_profiles');
        Schema::dropIfExists('user_profiles');
    }
};
