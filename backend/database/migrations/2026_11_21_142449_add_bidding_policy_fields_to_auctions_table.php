<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('auctions', function (Blueprint $table): void {
            // Nullable per-auction overrides; null means use the platform config.
            $table->unsignedInteger('extension_threshold_seconds')->nullable()->after('extension_count');
            $table->unsignedInteger('extension_duration_seconds')->nullable()->after('extension_threshold_seconds');
            $table->unsignedInteger('max_extensions')->nullable()->after('extension_duration_seconds');
            $table->timestamp('original_ends_at')->nullable()->after('ends_at');
        });
    }

    public function down(): void
    {
        Schema::table('auctions', function (Blueprint $table): void {
            $table->dropColumn([
                'extension_threshold_seconds',
                'extension_duration_seconds',
                'max_extensions',
                'original_ends_at',
            ]);
        });
    }
};
