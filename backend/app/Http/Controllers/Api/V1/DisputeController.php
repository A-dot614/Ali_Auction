<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreDisputeMessageRequest;
use App\Http\Requests\Api\V1\StoreDisputeRequest;
use App\Http\Resources\Api\V1\DisputeResource;
use App\Models\Dispute;
use App\Models\DisputeMessage;
use App\Models\Order;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DisputeController extends Controller
{
    public function __construct(private readonly AuditService $audit) {}

    public function store(StoreDisputeRequest $request, Order $order): JsonResponse
    {
        $this->authorize('dispute', $order);

        $existing = Dispute::where('order_id', $order->id)->whereIn('status', ['open', 'in_review'])->first();

        if ($existing !== null) {
            return ApiResponse::data(new DisputeResource($existing->load('messages')), [], 200);
        }

        $dispute = Dispute::create([
            'order_id' => $order->id,
            'opened_by' => $request->user()->id,
            'reason_code' => $request->validated('reason_code'),
            'description' => $request->validated('description'),
        ]);

        $order->update(['status' => 'disputed']);
        $this->audit->record('dispute.opened', 'dispute', (string) $dispute->id, [
            'order_id' => $order->id,
        ]);

        return ApiResponse::data(new DisputeResource($dispute), [], 201);
    }

    public function show(Request $request, Dispute $dispute): JsonResponse
    {
        $this->authorize('view', $dispute);

        return ApiResponse::data(new DisputeResource($dispute->load('messages.user')));
    }

    public function storeMessage(StoreDisputeMessageRequest $request, Dispute $dispute): JsonResponse
    {
        $this->authorize('addMessage', $dispute);

        DisputeMessage::create([
            'dispute_id' => $dispute->id,
            'user_id' => $request->user()->id,
            'body' => $request->validated('message'),
        ]);

        return ApiResponse::data(new DisputeResource($dispute->load('messages.user')), [], 201);
    }
}
