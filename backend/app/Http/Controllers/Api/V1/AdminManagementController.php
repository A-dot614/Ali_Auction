<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ListingResource;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Listing;
use App\Models\Order;
use App\Models\PlatformSetting;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Full administrative control plane: users, roles, listings, categories,
 * orders, coupons and platform settings. Every mutation is audit-logged.
 */
class AdminManagementController extends Controller
{
    private const SETTING_KEYS = [
        'fees.rules_approved',
        'fees.buyer_premium_basis_points',
        'fees.commission_basis_points',
        'fees.commission_payer',
        'fees.commission_base',
        'marketplace.maintenance',
        'marketplace.support_email',
        'marketplace.default_currency',
    ];

    public function __construct(private readonly AuditService $audit) {}

    public function storeUser(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8', 'max:128'],
            'phone' => ['nullable', 'string', 'max:32'],
            'status' => ['required', Rule::in(['pending_verification', 'active', 'suspended', 'closed'])],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,slug'],
        ]);

        $generated = empty($data['password']);
        $password = $data['password'] ?? Str::password(14, symbols: false);

        $user = DB::transaction(function () use ($data, $password): User {
            $user = User::create([
                'name' => $data['name'],
                'email' => mb_strtolower($data['email']),
                'password' => Hash::make($password),
                'phone' => $data['phone'] ?? null,
                'status' => $data['status'],
                'email_verified_at' => $data['status'] === 'active' ? now() : null,
            ]);

            $user->profile()->create(['display_name' => $data['name']]);
            $user->roles()->sync(Role::whereIn('slug', $data['roles'])->pluck('id'));

            return $user;
        });

        $this->audit->record('admin.user_created', 'user', (string) $user->id, [
            'roles' => $data['roles'],
            'status' => $data['status'],
        ], 'User created by administrator.');

        return ApiResponse::data(array_merge(
            (new UserResource($user->load('roles', 'profile')))->resolve($request),
            $generated ? ['temporary_password' => $password] : [],
        ), [], 201);
    }

    public function updateUser(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32'],
            'status' => ['sometimes', Rule::in(['pending_verification', 'active', 'suspended', 'closed'])],
            'email_verified' => ['sometimes', 'boolean'],
            'roles' => ['sometimes', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,slug'],
        ]);

        if ($request->user()->id === $user->id) {
            if (isset($data['status']) && in_array($data['status'], ['suspended', 'closed'], true)) {
                throw DomainException::forbidden('You cannot suspend or close your own account.', 'CANNOT_CHANGE_OWN_STATUS');
            }

            if (isset($data['roles']) && ! in_array('admin', $data['roles'], true) && ! in_array('super_admin', $data['roles'], true)) {
                throw DomainException::forbidden('You cannot remove your own administrator access.', 'CANNOT_REMOVE_OWN_ADMIN');
            }
        }

        $previous = ['status' => $user->status, 'roles' => $user->roles->pluck('slug')->all()];

        DB::transaction(function () use ($user, $data): void {
            foreach (['name', 'email', 'phone', 'status'] as $field) {
                if (array_key_exists($field, $data) && $data[$field] !== null) {
                    $user->{$field} = $field === 'email' ? mb_strtolower($data[$field]) : $data[$field];
                }
            }

            if (array_key_exists('email_verified', $data)) {
                $user->email_verified_at = $data['email_verified'] ? now() : null;
                if ($data['email_verified'] && $user->status === 'pending_verification') {
                    $user->status = 'active';
                }
            }

            $user->save();

            if (isset($data['roles'])) {
                $user->roles()->sync(Role::whereIn('slug', $data['roles'])->pluck('id'));
            }

            if (in_array($user->status, ['suspended', 'closed'], true)) {
                $user->tokens()->delete();
            }
        });

        $this->audit->record('admin.user_updated', 'user', (string) $user->id, [
            'from' => $previous,
            'to' => ['status' => $user->status, 'roles' => $user->roles()->pluck('slug')->all()],
        ], 'User updated by administrator.');

        return ApiResponse::data((new UserResource($user->fresh('roles', 'profile')))->resolve($request));
    }

    public function resetUserPassword(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'password' => ['nullable', 'string', 'min:8', 'max:128'],
        ]);

        $password = $data['password'] ?? Str::password(14, symbols: false);
        $user->forceFill(['password' => Hash::make($password)])->save();
        $user->tokens()->delete();

        $this->audit->record('admin.password_reset', 'user', (string) $user->id, [], 'Password reset by administrator.');

        return ApiResponse::data([
            'user_id' => $user->id,
            'temporary_password' => $password,
        ]);
    }

    public function updateListing(Request $request, Listing $listing): JsonResponse
    {
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'description' => ['sometimes', 'string', 'max:20000'],
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'condition' => ['sometimes', 'nullable', 'string', 'max:40'],
            'status' => ['sometimes', Rule::in(['draft', 'pending_review', 'published', 'paused', 'rejected', 'sold', 'expired', 'removed'])],
            'shipping_cost_minor' => ['sometimes', 'integer', 'min:0'],
            'returns_accepted' => ['sometimes', 'boolean'],
            'return_days' => ['sometimes', 'integer', 'between:1,365'],
            'buy_now_price_minor' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'allow_offers' => ['sometimes', 'boolean'],
        ]);

        $listing->fill(array_filter([
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'condition' => $data['condition'] ?? null,
            'status' => $data['status'] ?? null,
            'shipping_cost_minor' => $data['shipping_cost_minor'] ?? null,
            'returns_accepted' => $data['returns_accepted'] ?? null,
            'return_days' => $data['return_days'] ?? null,
        ], fn ($value) => $value !== null))->save();

        if ($listing->auction !== null) {
            $auctionData = [];

            if (array_key_exists('buy_now_price_minor', $data)) {
                $auctionData['buy_now_price_minor'] = $data['buy_now_price_minor'];
            }

            if (array_key_exists('allow_offers', $data)) {
                $auctionData['allow_offers'] = $data['allow_offers'];
            }

            if ($auctionData !== []) {
                $listing->auction->update($auctionData);
            }
        }

        $this->audit->record('admin.listing_updated', 'listing', (string) $listing->id, $data, 'Listing updated by administrator.');

        return ApiResponse::data(new ListingResource($listing->fresh(['images', 'category', 'seller', 'auction'])));
    }

    public function destroyListing(Request $request, Listing $listing): JsonResponse
    {
        $this->audit->record('admin.listing_deleted', 'listing', (string) $listing->id, [
            'title' => $listing->title,
        ], 'Listing deleted by administrator.');

        $listing->delete();

        return ApiResponse::message('Listing removed.');
    }

    public function categories(): JsonResponse
    {
        return ApiResponse::data(
            Category::withCount('listings')->orderBy('sort_order')->orderBy('name')->get()->map(fn (Category $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'parent_id' => $category->parent_id,
                'description' => $category->description,
                'is_active' => $category->is_active,
                'sort_order' => $category->sort_order,
                'listings_count' => $category->listings_count,
            ])->all(),
        );
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string', 'max:2000'],
            'icon' => ['nullable', 'string', 'max:80'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $base = Str::slug($data['slug'] ?? $data['name']) ?: 'category';
        $slug = $base;
        $suffix = 2;

        while (Category::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        $category = Category::create([
            'name' => $data['name'],
            'slug' => $slug,
            'parent_id' => $data['parent_id'] ?? null,
            'description' => $data['description'] ?? null,
            'icon' => $data['icon'] ?? null,
            'is_active' => $data['is_active'] ?? true,
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->audit->record('admin.category_created', 'category', (string) $category->id, ['name' => $category->name]);

        return ApiResponse::data($category, [], 201);
    }

    public function updateCategory(Request $request, Category $category): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'slug' => ['sometimes', 'string', 'max:140', Rule::unique('categories', 'slug')->ignore($category->id)],
            'parent_id' => ['sometimes', 'nullable', 'integer', 'exists:categories,id'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'icon' => ['sometimes', 'nullable', 'string', 'max:80'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if (isset($data['parent_id']) && $data['parent_id'] === $category->id) {
            throw DomainException::unprocessable('A category cannot be its own parent.', 'INVALID_PARENT');
        }

        $category->fill($data)->save();
        $this->audit->record('admin.category_updated', 'category', (string) $category->id, $data);

        return ApiResponse::data($category->fresh());
    }

    public function destroyCategory(Request $request, Category $category): JsonResponse
    {
        if ($category->listings()->exists()) {
            throw DomainException::conflict('Move the listings in this category before deleting it.', 'CATEGORY_NOT_EMPTY');
        }

        $category->delete();
        $this->audit->record('admin.category_deleted', 'category', (string) $category->id, ['name' => $category->name]);

        return ApiResponse::message('Category removed.');
    }

    public function updateOrder(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['pending', 'awaiting_payment', 'paid', 'shipped', 'completed', 'cancelled', 'refunded'])],
            'payment_status' => ['sometimes', Rule::in(['unpaid', 'paid', 'partially_refunded', 'refunded'])],
            'shipping_status' => ['sometimes', Rule::in(['pending', 'not_required', 'shipped', 'delivered', 'returned'])],
            'reason' => ['required', 'string', 'max:500'],
        ]);

        $previous = $order->only(['status', 'payment_status', 'shipping_status']);
        $order->fill(collect($data)->except('reason')->filter(fn ($value) => $value !== null)->all())->save();

        $this->audit->record('admin.order_updated', 'order', (string) $order->id, [
            'from' => $previous,
            'to' => $order->only(['status', 'payment_status', 'shipping_status']),
        ], $data['reason']);

        return ApiResponse::data([
            'id' => $order->id,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'shipping_status' => $order->shipping_status,
        ]);
    }

    public function settings(): JsonResponse
    {
        $values = [];

        foreach (self::SETTING_KEYS as $key) {
            $values[$key] = PlatformSetting::get($key, $this->defaultSetting($key));
        }

        return ApiResponse::data([
            'values' => $values,
            'payment_gateway' => config('payments.gateway'),
            'environment' => app()->environment(),
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'values' => ['required', 'array'],
            'values.fees.rules_approved' => ['sometimes', 'boolean'],
            'values.fees.buyer_premium_basis_points' => ['sometimes', 'integer', 'between:0,10000'],
            'values.fees.commission_basis_points' => ['sometimes', 'integer', 'between:0,10000'],
            'values.fees.commission_payer' => ['sometimes', Rule::in(['buyer', 'seller'])],
            'values.fees.commission_base' => ['sometimes', Rule::in(['hammer', 'subtotal'])],
            'values.marketplace.maintenance' => ['sometimes', 'boolean'],
            'values.marketplace.support_email' => ['sometimes', 'email', 'max:255'],
            'values.marketplace.default_currency' => ['sometimes', 'string', 'size:3'],
        ]);

        $values = (array) $request->input('values', []);

        foreach ($values as $key => $value) {
            if (in_array($key, self::SETTING_KEYS, true)) {
                PlatformSetting::put($key, $value);
            }
        }

        $this->audit->record('admin.settings_updated', 'platform', 'settings', $values, 'Platform settings updated.');

        return $this->settings();
    }

    public function coupons(): JsonResponse
    {
        return ApiResponse::data(
            Coupon::orderByDesc('created_at')->get()->map(fn (Coupon $coupon): array => [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'type' => $coupon->type,
                'value' => $coupon->value,
                'min_order_minor' => $coupon->min_order_minor,
                'max_uses' => $coupon->max_uses,
                'uses' => $coupon->uses,
                'starts_at' => $coupon->starts_at?->toIso8601String(),
                'ends_at' => $coupon->ends_at?->toIso8601String(),
                'is_active' => $coupon->is_active,
            ])->all(),
        );
    }

    public function storeCoupon(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40', 'unique:coupons,code'],
            'type' => ['required', Rule::in(['percent', 'fixed'])],
            'value' => ['required', 'integer', 'min:1'],
            'min_order_minor' => ['sometimes', 'integer', 'min:0'],
            'max_uses' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'starts_at' => ['sometimes', 'nullable', 'date'],
            'ends_at' => ['sometimes', 'nullable', 'date', 'after:starts_at'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if ($data['type'] === 'percent' && $data['value'] > 100) {
            throw DomainException::unprocessable('A percentage coupon cannot exceed 100.', 'INVALID_COUPON_VALUE');
        }

        $coupon = Coupon::create([
            ...$data,
            'code' => mb_strtoupper($data['code']),
            'min_order_minor' => $data['min_order_minor'] ?? 0,
            'is_active' => $data['is_active'] ?? true,
        ]);

        $this->audit->record('admin.coupon_created', 'coupon', (string) $coupon->id, ['code' => $coupon->code]);

        return ApiResponse::data($coupon, [], 201);
    }

    public function updateCoupon(Request $request, Coupon $coupon): JsonResponse
    {
        $data = $request->validate([
            'code' => ['sometimes', 'string', 'max:40', Rule::unique('coupons', 'code')->ignore($coupon->id)],
            'type' => ['sometimes', Rule::in(['percent', 'fixed'])],
            'value' => ['sometimes', 'integer', 'min:1'],
            'min_order_minor' => ['sometimes', 'integer', 'min:0'],
            'max_uses' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'starts_at' => ['sometimes', 'nullable', 'date'],
            'ends_at' => ['sometimes', 'nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (isset($data['code'])) {
            $data['code'] = mb_strtoupper($data['code']);
        }

        $coupon->fill($data)->save();
        $this->audit->record('admin.coupon_updated', 'coupon', (string) $coupon->id, $data);

        return ApiResponse::data($coupon->fresh());
    }

    public function destroyCoupon(Request $request, Coupon $coupon): JsonResponse
    {
        $coupon->delete();
        $this->audit->record('admin.coupon_deleted', 'coupon', (string) $coupon->id, ['code' => $coupon->code]);

        return ApiResponse::message('Coupon removed.');
    }

    public function roles(): JsonResponse
    {
        return ApiResponse::data(Role::withCount('permissions')->orderBy('slug')->get()->map(fn (Role $role): array => [
            'slug' => $role->slug,
            'name' => $role->name,
            'permissions_count' => $role->permissions_count,
        ])->all());
    }

    private function defaultSetting(string $key): mixed
    {
        return match ($key) {
            'fees.rules_approved' => (bool) config('auction.fees.rules_approved'),
            'fees.buyer_premium_basis_points' => (int) config('auction.fees.buyer_premium_basis_points'),
            'fees.commission_basis_points' => (int) config('auction.fees.commission_basis_points'),
            'fees.commission_payer' => (string) config('auction.fees.commission_payer'),
            'fees.commission_base' => (string) config('auction.fees.commission_base'),
            'marketplace.maintenance' => false,
            'marketplace.support_email' => config('marketplace.support_email'),
            'marketplace.default_currency' => 'CAD',
            default => null,
        };
    }
}
