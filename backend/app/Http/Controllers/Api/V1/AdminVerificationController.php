<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ReviewSellerVerificationRequest;
use App\Http\Resources\Api\V1\SellerVerificationDocumentResource;
use App\Models\SellerProfile;
use App\Models\SellerVerificationDocument;
use App\Services\SellerVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminVerificationController extends Controller
{
    public function __construct(private readonly SellerVerificationService $documents) {}

    public function documents(SellerProfile $seller): JsonResponse
    {
        return ApiResponse::collection(
            SellerVerificationDocumentResource::collection($this->documents->listFor($seller)),
        );
    }

    public function download(Request $request, SellerVerificationDocument $document): StreamedResponse
    {
        $this->authorize('view', $document);

        $this->documents->recordDownload($document, $request->user());

        $filename = str_replace(['"', "\r", "\n"], '', basename($document->original_filename));

        return Storage::disk('private')->download($document->path, $filename);
    }

    public function review(ReviewSellerVerificationRequest $request, SellerProfile $seller): JsonResponse
    {
        $data = $request->validated();
        $seller = $this->documents->review($seller, $data['status'], $data['reason'], $request->user());

        return ApiResponse::data([
            'id' => $seller->id,
            'verification_status' => $seller->verification_status,
        ]);
    }
}
