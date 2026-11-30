<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AuctionResource;
use App\Http\Resources\Api\V1\ListingResource;
use App\Http\Resources\Api\V1\OrderResource;
use App\Http\Resources\Api\V1\UserResource;
use App\Jobs\ProcessPaymentWebhook;
use App\Models\Auction;
use App\Models\AuditLog;
use App\Models\Bid;
use App\Models\Dispute;
use App\Models\Listing;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\SellerProfile;
use App\Models\User;
use App\Models\WebhookEvent;
use App\Services\AuditService;
use App\Services\ListingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function __construct(
        private readonly ListingService $listings,
        private readonly AuditService $audit,
    ) {}

    public function overview(): JsonResponse
    {
        $paidOrders = Order::query()->where('payment_status', 'paid');
        $monthStart = now()->startOfMonth()->subMonths(5);

        $monthly = Order::query()
            ->where('payment_status', 'paid')
            ->whereNotNull('paid_at')
            ->where('paid_at', '>=', $monthStart)
            ->get(['paid_at', 'total_minor'])
            ->groupBy(fn (Order $order): string => $order->paid_at?->format('Y-m') ?? '');

        $ordersByMonth = [];

        for ($offset = 5; $offset >= 0; $offset--) {
            $month = now()->startOfMonth()->subMonths($offset);
            $key = $month->format('Y-m');
            $rows = $monthly->get($key, collect());

            $ordersByMonth[] = [
                'month' => $key,
                'orders' => $rows->count(),
                'revenue_minor' => (int) $rows->sum('total_minor'),
            ];
        }

        $recentOrders = Order::query()
            ->with(['buyer:id,name', 'seller:id,store_name'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn (Order $order): array => [
                'id' => $order->id,
                'tracking_reference' => $order->tracking_reference,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'total_minor' => (int) $order->total_minor,
                'currency' => $order->currency,
                'created_at' => $order->created_at?->toIso8601String(),
                'buyer_name' => $order->buyer?->name,
                'seller_store_name' => $order->seller?->store_name,
            ]);

        return ApiResponse::data([
            'users' => User::count(),
            'sellers' => SellerProfile::count(),
            'listings' => Listing::count(),
            'pending_listings' => Listing::where('status', 'pending_review')->count(),
            'live_auctions' => Auction::whereIn('status', ['active', 'extended'])->count(),
            'orders' => Order::count(),
            'paid_orders' => (clone $paidOrders)->count(),
            'gmv_minor' => (int) (clone $paidOrders)->sum('hammer_price_minor'),
            'revenue_minor' => (int) (clone $paidOrders)->sum('total_minor'),
            'revenue_30d_minor' => (int) (clone $paidOrders)
                ->where('paid_at', '>=', now()->subDays(30))
                ->sum('total_minor'),
            'open_disputes' => Dispute::whereIn('status', ['open', 'in_review'])->count(),
            'new_users_30d' => User::where('created_at', '>=', now()->subDays(30))->count(),
            'pending_verifications' => SellerProfile::whereIn('verification_status', ['pending_review', 'submitted'])
                ->count(),
            'failed_jobs' => DB::table('failed_jobs')->count(),
            'orders_by_month' => $ordersByMonth,
            'recent_orders' => $recentOrders,
        ]);
    }

    public function users(Request $request): JsonResponse
    {
        $query = User::with('roles', 'profile')->orderByDesc('created_at');

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->where(function ($builder) use ($search): void {
                $builder->whereRaw('LOWER(name) LIKE ?', ['%'.$search.'%'])
                    ->orWhereRaw('LOWER(email) LIKE ?', ['%'.$search.'%']);
            });
        }

        return ApiResponse::collection(
            UserResource::collection($query->paginate(min(max($request->integer('per_page', 20), 1), 50))),
        );
    }

    public function showUser(Request $request, User $user): JsonResponse
    {
        $user->load('roles.permissions', 'profile');
        $seller = $user->sellerProfile;

        $counts = [
            'listings' => Listing::where('seller_id', $seller?->id)->count(),
            'seller_profile_status' => $seller?->status,
            'bids' => Bid::where('bidder_user_id', $user->id)->count(),
            'orders' => Order::where('buyer_user_id', $user->id)->count(),
            'disputes' => Dispute::where('opened_by', $user->id)->count(),
        ];

        return ApiResponse::data(array_merge(
            (new UserResource($user))->resolve($request),
            $counts,
            ['counts' => $counts],
        ));
    }

    public function auctions(Request $request): JsonResponse
    {
        $query = Auction::with([
            'listing.images',
            'listing.category',
            'listing.seller.user.profile',
        ])->withCount('bids')->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('listing_status')) {
            $query->whereHas(
                'listing',
                fn ($listing) => $listing->where('status', $request->string('listing_status')),
            );
        }

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->whereHas('listing', fn ($listing) => $listing->whereRaw('LOWER(title) LIKE ?', ['%'.$search.'%']));
        }

        return ApiResponse::collection(
            AuctionResource::collection(
                $query->paginate(min(max($request->integer('per_page', 20), 1), 50))->withQueryString(),
            ),
        );
    }

    public function listings(Request $request): JsonResponse
    {
        $query = Listing::with(['images', 'category', 'seller.user.profile', 'auction'])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->whereRaw('LOWER(title) LIKE ?', ['%'.$search.'%']);
        }

        return ApiResponse::collection(
            ListingResource::collection($query->paginate(min(max($request->integer('per_page', 20), 1), 100))),
        );
    }

    public function moderate(Request $request, Listing $listing): JsonResponse
    {
        $this->authorize('moderate', $listing);
        $data = $request->validate([
            'action' => ['required', 'in:approve,reject,pause,remove'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        return ApiResponse::data(new ListingResource(
            $this->listings->moderate($listing, $data['action'], $request->user(), $data['reason']),
        ));
    }

    public function orders(Request $request): JsonResponse
    {
        $orders = Order::with(['buyer', 'seller', 'auction.listing.images'])
            ->orderByDesc('created_at')
            ->paginate(min(max($request->integer('per_page', 20), 1), 50));

        return ApiResponse::collection(OrderResource::collection($orders));
    }

    public function auditLogs(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'actor_id' => ['sometimes', 'integer'],
            'action' => ['sometimes', 'string', 'max:100'],
            'target_type' => ['sometimes', 'string', 'max:100'],
            'target_id' => ['sometimes', 'string', 'max:64'],
            'date_from' => ['sometimes', 'date'],
            'date_to' => ['sometimes', 'date'],
        ]);

        $query = AuditLog::with('actor')->orderByDesc('created_at');
        $columns = [
            'actor_id' => 'actor_user_id',
            'action' => 'action',
            'target_type' => 'target_type',
            'target_id' => 'target_id',
        ];

        foreach ($columns as $filter => $column) {
            if (isset($filters[$filter])) {
                $query->where($column, $filters[$filter]);
            }
        }

        if (isset($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        $logs = $query->paginate(min(max($request->integer('per_page', 20), 1), 50));

        return ApiResponse::collection(
            $logs->through(fn (AuditLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'target_type' => $log->target_type,
                'target_id' => $log->target_id,
                'reason' => $log->reason,
                'metadata' => $log->metadata,
                'actor' => $log->actor?->name,
                'created_at' => $log->created_at?->toIso8601String(),
            ]),
        );
    }

    public function sellerVerifications(Request $request): JsonResponse
    {
        $sellers = SellerProfile::with('user')
            ->orderByDesc('created_at')
            ->paginate(min(max($request->integer('per_page', 20), 1), 50))
            ->through(fn (SellerProfile $seller) => [
                'id' => $seller->id,
                'user' => [
                    'id' => $seller->user?->id,
                    'name' => $seller->user?->name,
                    'email' => $seller->user?->email,
                ],
                'store_name' => $seller->store_name,
                'verification_status' => $seller->verification_status,
                'status' => $seller->status,
                'created_at' => $seller->created_at?->toIso8601String(),
            ]);

        return ApiResponse::collection($sellers);
    }

    public function retryWebhook(Request $request, WebhookEvent $webhookEvent): JsonResponse
    {
        if (! in_array($webhookEvent->processing_status, ['failed', 'received'], true)) {
            throw DomainException::conflict(
                'Only failed or received webhook events can be retried.',
                'WEBHOOK_EVENT_NOT_RETRYABLE',
            );
        }

        $previousStatus = $webhookEvent->processing_status;

        $webhookEvent->update([
            'processing_status' => 'received',
            'last_error' => null,
            'processed_at' => null,
        ]);

        $this->audit->record(
            'payment.webhook_retry_requested',
            'webhook_event',
            (string) $webhookEvent->id,
            [
                'event_type' => $webhookEvent->event_type,
                'from' => $previousStatus,
                'to' => 'received',
            ],
            'Manual retry requested by an administrator.',
            $request->user(),
        );

        // Never mark the event processed here; the job re-evaluates the payload.
        ProcessPaymentWebhook::dispatch($webhookEvent->id)->afterCommit();

        return ApiResponse::data([
            'event_id' => $webhookEvent->id,
            'provider_event_id' => $webhookEvent->provider_event_id,
            'processing_status' => $webhookEvent->processing_status,
        ]);
    }

    public function failedJobs(Request $request): JsonResponse
    {
        $jobs = DB::table('failed_jobs')
            ->select(['id', 'connection', 'queue', 'exception', 'failed_at'])
            ->orderByDesc('failed_at')
            ->paginate(min(max($request->integer('per_page', 20), 1), 50))
            ->through(fn ($job) => [
                'id' => $job->id,
                'connection' => $job->connection,
                'queue' => $job->queue,
                'exception' => $this->redactException($job->exception),
                'failed_at' => (string) $job->failed_at,
            ]);

        return ApiResponse::collection($jobs);
    }

    public function payments(Request $request): JsonResponse
    {
        $payments = PaymentTransaction::with('order')
            ->orderByDesc('created_at')
            ->paginate(min(max($request->integer('per_page', 20), 1), 50))
            ->through(fn (PaymentTransaction $payment) => [
                'id' => $payment->id,
                'order_id' => $payment->order_id,
                'order_reference' => $payment->order?->tracking_reference,
                'provider' => $payment->provider,
                'status' => $payment->status,
                'amount_minor' => (int) $payment->amount_minor,
                'currency' => $payment->currency,
                'created_at' => $payment->created_at?->toIso8601String(),
            ]);

        return ApiResponse::collection($payments);
    }

    public function disputes(): JsonResponse
    {
        return ApiResponse::collection(
            Dispute::with('order.buyer', 'opener')
                ->orderByDesc('created_at')
                ->paginate(20)
                ->through(fn (Dispute $dispute) => [
                    'id' => $dispute->id,
                    'order_id' => $dispute->order_id,
                    'reason_code' => $dispute->reason_code,
                    'status' => $dispute->status,
                    'description' => $dispute->description,
                    'created_at' => $dispute->created_at?->toIso8601String(),
                ]),
        );
    }

    public function resolveDispute(Request $request, Dispute $dispute): JsonResponse
    {
        $this->authorize('resolve', $dispute);
        $data = $request->validate([
            'resolution' => ['required', 'string', 'max:3000'],
            'status' => ['required', 'in:resolved,rejected'],
        ]);

        $dispute->update([
            'status' => $data['status'],
            'resolution' => $data['resolution'],
            'resolved_by' => $request->user()->id,
            'resolved_at' => now(),
        ]);

        $this->audit->record('dispute.resolved', 'dispute', (string) $dispute->id, [
            'status' => $data['status'],
        ], $data['resolution']);

        return ApiResponse::data([
            'id' => $dispute->id,
            'status' => $dispute->status,
            'resolution' => $dispute->resolution,
        ]);
    }

    public function updateUserStatus(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending_verification,active,suspended,closed'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        if ($request->user()->id === $user->id && in_array($data['status'], ['suspended', 'closed'], true)) {
            throw DomainException::forbidden('You cannot suspend or close your own account.', 'CANNOT_CHANGE_OWN_STATUS');
        }

        $previous = $user->status;
        $user->update(['status' => $data['status']]);

        if (in_array($data['status'], ['suspended', 'closed'], true)) {
            $user->tokens()->delete();
        }

        $this->audit->record('user.status_changed', 'user', (string) $user->id, [
            'from' => $previous,
            'to' => $data['status'],
        ], $data['reason']);

        return ApiResponse::data(new UserResource($user->load('roles', 'profile')));
    }

    private function redactException(?string $exception): string
    {
        if ($exception === null || $exception === '') {
            return '';
        }

        $redacted = (string) preg_replace(
            [
                '/https?:\/\/\S*(?:signature|expires)=[^\s"\']+/i',
                '/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/',
                '/\b(?:sk|pk|rk|whsec)_(?:live|test)_[A-Za-z0-9]+/i',
                '/\b(?:SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|FROM|WHERE|JOIN)\b[^;]{0,180}/i',
                '#(?:(?:[A-Za-z]:)?/)[A-Za-z0-9_.~/\-]+#',
                '/\b[a-f0-9]{32,}\b/i',
                '/\b[A-Za-z0-9+\/]{40,}={0,2}\b/',
                '/\b(password|secret|token|authorization|api[_\-]?key)\s*[:=]\s*\S+/i',
                '/\s+/',
            ],
            [
                '[url_redacted]',
                '[email_redacted]',
                '[key_redacted]',
                '[sql_redacted]',
                '[path_redacted]',
                '[blob_redacted]',
                '[blob_redacted]',
                '$1=[redacted]',
                ' ',
            ],
            $exception,
        );

        return Str::limit(trim($redacted), 240, ' [truncated]');
    }
}
