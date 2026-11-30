<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('status', 32)->default('pending_verification')->after('email');
            $table->string('phone', 32)->nullable()->after('email');
            $table->string('province_code', 4)->nullable()->after('phone');
            $table->timestamp('last_login_at')->nullable()->after('email_verified_at');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['status']);
            $table->dropColumn(['status', 'phone', 'province_code', 'last_login_at']);
        });
    }
};
