<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateNotificationPreferencesRequest;
use App\Http\Resources\Api\V1\NotificationResource;
use App\Models\NotificationPreference;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(private readonly AuditService $audit) {}

    public function index(Request $request): JsonResponse
    {
        $notifications = $request->user()->notifications()
            ->orderByDesc('created_at')
            ->paginate(min(max($request->integer('per_page', 20), 1), 50));

        return ApiResponse::collection(NotificationResource::collection($notifications));
    }

    public function markRead(Request $request, int $notification): JsonResponse
    {
        $record = $request->user()->notifications()->findOrFail($notification);
        $record->update(['read_at' => $record->read_at ?? now()]);

        return ApiResponse::data(new NotificationResource($record));
    }

    public function preferences(Request $request): JsonResponse
    {
        $preferences = NotificationPreference::forUser($request->user());

        return ApiResponse::data($preferences->toPreferencesArray());
    }

    public function updatePreferences(UpdateNotificationPreferencesRequest $request): JsonResponse
    {
        $data = $request->validated();
        $preferences = NotificationPreference::forUser($request->user());
        $preferences->fill($data)->save();

        $this->audit->record('notification.preferences_updated', 'notification_preference', (string) $request->user()->id, [
            'keys' => array_keys($data),
        ], null, $request->user());

        return ApiResponse::data($preferences->toPreferencesArray());
    }

    public function readAll(Request $request): JsonResponse
    {
        $count = $request->user()->notifications()->unread()->update(['read_at' => now()]);

        return ApiResponse::data(['count' => $count]);
    }
}
