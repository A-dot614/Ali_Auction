<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreShipmentRequest;
use App\Http\Requests\Api\V1\UpdateShipmentRequest;
use App\Http\Resources\Api\V1\ShipmentResource;
use App\Models\Order;
use App\Models\Shipment;
use App\Services\ShippingService;
use Illuminate\Http\JsonResponse;

class ShipmentController extends Controller
{
    public function __construct(private readonly ShippingService $shipments) {}

    public function store(StoreShipmentRequest $request, Order $order): JsonResponse
    {
        $this->authorize('manageShipments', $order);

        $shipment = $this->shipments->create($order, $request->validated(), $request->user());

        return ApiResponse::data(new ShipmentResource($shipment), [], 201);
    }

    public function update(UpdateShipmentRequest $request, Shipment $shipment): JsonResponse
    {
        $this->authorize('update', $shipment);

        $shipment = $this->shipments->update($shipment, $request->validated(), $request->user());

        return ApiResponse::data(new ShipmentResource($shipment));
    }
}
