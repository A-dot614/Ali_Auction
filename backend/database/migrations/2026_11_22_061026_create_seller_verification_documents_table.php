<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seller_verification_documents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('seller_profile_id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 40);
            $table->string('disk', 32)->default('private');
            $table->string('path', 512);
            $table->string('original_filename', 255);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes');
            $table->char('checksum_sha256', 64);
            $table->string('status', 32)->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['seller_profile_id', 'status'], 'seller_documents_profile_status_index');
            $table->index(['status', 'submitted_at'], 'seller_documents_status_submitted_index');
            $table->index('reviewed_by', 'seller_documents_reviewer_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seller_verification_documents');
    }
};
