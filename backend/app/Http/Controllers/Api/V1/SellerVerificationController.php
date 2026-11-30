<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreVerificationDocumentRequest;
use App\Http\Resources\Api\V1\SellerVerificationDocumentResource;
use App\Models\SellerVerificationDocument;
use App\Services\SellerVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerVerificationController extends Controller
{
    public function __construct(private readonly SellerVerificationService $documents) {}

    public function index(Request $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::forbidden('A seller profile is required.', 'SELLER_PROFILE_REQUIRED');
        }

        return ApiResponse::collection(
            SellerVerificationDocumentResource::collection($this->documents->listFor($seller)),
        );
    }

    public function store(StoreVerificationDocumentRequest $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::forbidden('A seller profile is required.', 'SELLER_PROFILE_REQUIRED');
        }

        $data = $request->validated();
        $document = $this->documents->store(
            $seller,
            $data['file'],
            $data['document_type'],
            $request->user(),
        );

        return ApiResponse::data(new SellerVerificationDocumentResource($document), [], 201);
    }

    public function destroy(Request $request, SellerVerificationDocument $document): JsonResponse
    {
        $this->authorize('delete', $document);

        $this->documents->delete($document, $request->user());

        return ApiResponse::message('Verification document deleted.');
    }
}
