<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Listing;
use App\Models\Message;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ConversationController extends Controller
{
    public function __construct(private readonly NotificationService $notifications) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $conversations = Conversation::with(['listing.images', 'buyer:id,name', 'seller:id,name'])
            ->withCount(['messages as unread_count' => fn ($query) => $query
                ->where('sender_user_id', '!=', $user->id)
                ->whereNull('read_at')])
            ->where(fn ($query) => $query->where('buyer_user_id', $user->id)->orWhere('seller_user_id', $user->id))
            ->orderByDesc('last_message_at')
            ->orderByDesc('id')
            ->paginate(20);

        return ApiResponse::collection($conversations->through(fn (Conversation $conversation): array => [
            'id' => $conversation->id,
            'subject' => $conversation->subject ?? $conversation->listing?->title ?? 'Conversation',
            'unread_count' => (int) $conversation->unread_count,
            'last_message_at' => $conversation->last_message_at?->toIso8601String(),
            'other_party' => $conversation->buyer_user_id === $user->id
                ? ['id' => $conversation->seller?->id, 'name' => $conversation->seller?->name]
                : ['id' => $conversation->buyer?->id, 'name' => $conversation->buyer?->name],
            'listing' => $conversation->listing ? [
                'id' => $conversation->listing->id,
                'title' => $conversation->listing->title,
                'slug' => $conversation->listing->slug,
                'image' => $conversation->listing->images->first() ? Storage::disk('public')->url($conversation->listing->images->first()->path) : null,
            ] : null,
        ]));
    }

    public function show(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeParticipant($request, $conversation);

        Message::where('conversation_id', $conversation->id)
            ->where('sender_user_id', '!=', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $conversation->load(['listing.images', 'buyer:id,name', 'seller:id,name']);

        return ApiResponse::data([
            'id' => $conversation->id,
            'subject' => $conversation->subject ?? $conversation->listing?->title,
            'other_party' => $conversation->buyer_user_id === $request->user()->id
                ? ['id' => $conversation->seller?->id, 'name' => $conversation->seller?->name]
                : ['id' => $conversation->buyer?->id, 'name' => $conversation->buyer?->name],
            'listing' => $conversation->listing ? [
                'id' => $conversation->listing->id,
                'title' => $conversation->listing->title,
                'slug' => $conversation->listing->slug,
            ] : null,
            'messages' => $conversation->messages()
                ->with('sender:id,name')
                ->orderBy('created_at')
                ->get()
                ->map(fn (Message $message): array => [
                    'id' => $message->id,
                    'body' => $message->body,
                    'sender_id' => $message->sender_user_id,
                    'sender_name' => $message->sender?->name,
                    'is_mine' => $message->sender_user_id === $request->user()->id,
                    'created_at' => $message->created_at?->toIso8601String(),
                ])->all(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'listing_id' => ['required', 'integer', 'exists:listings,id'],
            'body' => ['required', 'string', 'max:4000'],
        ]);

        $user = $request->user();
        $listing = Listing::with('seller.user')->findOrFail($data['listing_id']);
        $sellerUser = $listing->seller?->user;

        if ($sellerUser === null) {
            throw DomainException::unprocessable('This listing has no seller to contact.', 'NO_SELLER');
        }

        if ($sellerUser->id === $user->id) {
            throw DomainException::unprocessable('You cannot message your own listing.', 'OWN_LISTING');
        }

        $conversation = Conversation::firstOrCreate(
            ['listing_id' => $listing->id, 'buyer_user_id' => $user->id],
            ['seller_user_id' => $sellerUser->id, 'subject' => $listing->title, 'last_message_at' => now()],
        );

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_user_id' => $user->id,
            'body' => $data['body'],
        ]);

        $conversation->update(['last_message_at' => now()]);

        $this->notifications->notify(
            $sellerUser,
            'message.received',
            'New buyer message',
            $user->name.' asked about '.$listing->title.'.',
            ['conversation_id' => $conversation->id],
        );

        return ApiResponse::data(['conversation_id' => $conversation->id, 'message_id' => $message->id], [], 201);
    }

    public function reply(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeParticipant($request, $conversation);
        $data = $request->validate(['body' => ['required', 'string', 'max:4000']]);

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_user_id' => $request->user()->id,
            'body' => $data['body'],
        ]);

        $conversation->update(['last_message_at' => now()]);
        $otherId = $conversation->buyer_user_id === $request->user()->id
            ? $conversation->seller_user_id
            : $conversation->buyer_user_id;

        $this->notifications->notify(
            \App\Models\User::findOrFail($otherId),
            'message.received',
            'New message',
            'You received a new message about '.($conversation->subject ?? 'an item').'.',
            ['conversation_id' => $conversation->id],
        );

        return ApiResponse::data([
            'id' => $message->id,
            'body' => $message->body,
            'created_at' => $message->created_at?->toIso8601String(),
        ], [], 201);
    }

    private function authorizeParticipant(Request $request, Conversation $conversation): void
    {
        $userId = $request->user()->id;

        if ($conversation->buyer_user_id !== $userId && $conversation->seller_user_id !== $userId && ! $request->user()->isStaff()) {
            throw DomainException::forbidden('You are not part of this conversation.', 'FORBIDDEN');
        }
    }
}
