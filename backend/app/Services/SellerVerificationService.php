<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\SellerProfile;
use App\Models\SellerVerificationDocument;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class SellerVerificationService
{
    private const MIME_EXTENSIONS = [
        'application/pdf' => 'pdf',
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
    ];

    public function __construct(private readonly AuditService $audit) {}

    /**
     * @return Collection<int, SellerVerificationDocument>
     */
    public function listFor(SellerProfile $seller): Collection
    {
        return $seller->verificationDocuments()
            ->orderByDesc('submitted_at')
            ->get();
    }

    public function store(
        SellerProfile $seller,
        UploadedFile $file,
        string $documentType,
        User $actor,
    ): SellerVerificationDocument {
        if (! in_array($documentType, config('kyc.document_types', []), true)) {
            throw DomainException::unprocessable('This document type is not accepted.', 'DOCUMENT_TYPE_NOT_ALLOWED');
        }

        $mimeType = (string) $file->getMimeType();

        if (! isset(self::MIME_EXTENSIONS[$mimeType])) {
            throw DomainException::unprocessable('This file type is not accepted.', 'DOCUMENT_MIME_NOT_ALLOWED');
        }

        $maxBytes = (int) config('kyc.max_file_size_kb', 5120) * 1024;

        if ($file->getSize() > $maxBytes) {
            throw DomainException::unprocessable('The document exceeds the maximum file size.', 'DOCUMENT_TOO_LARGE');
        }

        $realPath = $file->getRealPath();

        if (! is_string($realPath) || $realPath === '') {
            throw DomainException::unprocessable('The uploaded file could not be read.', 'DOCUMENT_UNREADABLE');
        }

        $checksum = hash_file('sha256', $realPath);
        $fileName = $documentType.'-'.strtolower(Str::random(32)).'.'.self::MIME_EXTENSIONS[$mimeType];
        $directory = trim((string) config('kyc.storage_directory', 'seller-verifications'), '/');
        $path = $directory.'/'.$seller->id.'/'.$fileName;
        $checksumValue = is_string($checksum) ? $checksum : '';
        $stored = false;
        $previousStatus = $seller->verification_status;

        try {
            return DB::transaction(function () use (
                $seller, $file, $documentType, $actor, $mimeType, $path,
                $checksumValue, &$stored, $previousStatus,
            ): SellerVerificationDocument {
                $stored = Storage::disk('private')->putFileAs(
                    dirname($path),
                    $file,
                    basename($path),
                    'private',
                );

                if (! $stored) {
                    throw new DomainException(
                        'The document could not be stored.',
                        'DOCUMENT_STORAGE_FAILED',
                        503,
                    );
                }

                $document = SellerVerificationDocument::create([
                    'seller_profile_id' => $seller->id,
                    'document_type' => $documentType,
                    'disk' => 'private',
                    'path' => $path,
                    'original_filename' => basename($file->getClientOriginalName()),
                    'mime_type' => $mimeType,
                    'size_bytes' => $file->getSize(),
                    'checksum_sha256' => $checksumValue,
                    'status' => 'pending',
                    'submitted_at' => now(),
                ]);

                // Resubmission is only triggered by this explicit upload action.
                $nextStatus = match (true) {
                    in_array($previousStatus, ['approved', 'rejected'], true) => 'resubmitted',
                    $previousStatus === 'not_submitted' => 'pending',
                    default => $previousStatus,
                };

                if ($nextStatus !== $previousStatus) {
                    $seller->verification_status = $nextStatus;
                    $seller->save();
                }

                $this->audit->record(
                    'seller.verification_document_uploaded',
                    'seller_verification_document',
                    (string) $document->id,
                    [
                        'seller_profile_id' => $seller->id,
                        'document_type' => $documentType,
                        'size_bytes' => (int) $file->getSize(),
                        'previous_status' => $previousStatus,
                        'new_status' => $nextStatus,
                    ],
                    null,
                    $actor,
                );

                return $document;
            });
        } catch (Throwable $exception) {
            if ($stored) {
                Storage::disk('private')->delete($path);
            }

            throw $exception;
        }
    }

    public function delete(SellerVerificationDocument $document, User $actor): void
    {
        if ($document->status !== 'pending' || $document->disk !== 'private') {
            throw DomainException::conflict('Only a pending private document can be deleted.', 'DOCUMENT_NOT_DELETABLE');
        }

        DB::transaction(function () use ($document, $actor): void {
            Storage::disk('private')->delete($document->path);
            $document->delete();

            $this->audit->record(
                'seller.verification_document_deleted',
                'seller_verification_document',
                (string) $document->id,
                ['seller_profile_id' => $document->seller_profile_id],
                null,
                $actor,
            );
        });
    }

    public function review(SellerProfile $seller, string $status, string $reason, User $reviewer): SellerProfile
    {
        if (! in_array($status, config('kyc.review_statuses', []), true)) {
            throw DomainException::unprocessable('This review status is not accepted.', 'VERIFICATION_STATUS_NOT_ALLOWED');
        }

        $previousStatus = $seller->verification_status;
        $documentStatus = $status === 'approved' ? 'approved' : 'rejected';

        DB::transaction(function () use ($seller, $status, $reason, $reviewer, $previousStatus, $documentStatus): void {
            $seller->verification_status = $status;
            $seller->save();

            $seller->verificationDocuments()
                ->where('status', 'pending')
                ->update([
                    'status' => $documentStatus,
                    'rejection_reason' => $status === 'approved' ? null : $reason,
                    'reviewed_at' => now(),
                    'reviewed_by' => $reviewer->id,
                ]);

            $this->audit->record(
                'seller.verification_reviewed',
                'seller_profile',
                (string) $seller->id,
                [
                    'from' => $previousStatus,
                    'to' => $status,
                    'document_status' => $documentStatus,
                ],
                $reason,
                $reviewer,
            );
        });

        return $seller->fresh();
    }

    public function recordDownload(SellerVerificationDocument $document, User $actor): void
    {
        $this->audit->record(
            'seller.verification_document_downloaded',
            'seller_verification_document',
            (string) $document->id,
            ['seller_profile_id' => $document->seller_profile_id],
            null,
            $actor,
        );
    }
}
