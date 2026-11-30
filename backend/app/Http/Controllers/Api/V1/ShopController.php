<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ShopOrder;
use App\Models\ShopReview;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ShopController extends Controller
{
    private function summary(int $productId): array
    {
        $row = ShopReview::query()
            ->where('product_id', $productId)
            ->selectRaw('COUNT(*) as total, AVG(rating) as average')
            ->first();

        return [
            'count' => (int) ($row->total ?? 0),
            'average' => round((float) ($row->average ?? 0), 1),
        ];
    }

    private function present(Product $product): array
    {
        $summary = $this->summary($product->id);

        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'title' => $product->title,
            'description' => $product->description,
            'category' => $product->category,
            'currency' => $product->currency,
            'price_minor' => $product->price_minor,
            'compare_at_minor' => $product->compare_at_minor,
            'discount_percent' => $product->compare_at_minor && $product->compare_at_minor > $product->price_minor
                ? (int) round((1 - $product->price_minor / $product->compare_at_minor) * 100)
                : 0,
            'image_url' => $product->image_path ? asset('storage/'.$product->image_path) : null,
            'stock' => $product->stock,
            'in_stock' => $product->stock > 0,
            'rating' => $summary,
        ];
    }

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->where('is_active', true);

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        if ($request->filled('q')) {
            $term = '%'.$request->string('q').'%';
            $query->where(function ($inner) use ($term): void {
                $inner->where('title', 'like', $term)->orWhere('description', 'like', $term);
            });
        }

        match ($request->string('sort')->value()) {
            'price_asc' => $query->orderBy('price_minor'),
            'price_desc' => $query->orderByDesc('price_minor'),
            'newest' => $query->orderByDesc('created_at'),
            'discount' => $query->orderByDesc(DB::raw('COALESCE(compare_at_minor - price_minor, 0)')),
            default => $query->orderBy('title'),
        };

        $products = $query->limit(60)->get();

        return response()->json([
            'data' => $products->map(fn (Product $product) => $this->present($product)),
            'meta' => [
                'categories' => Product::query()
                    ->where('is_active', true)
                    ->distinct()
                    ->orderBy('category')
                    ->pluck('category'),
                'count' => $products->count(),
            ],
        ]);
    }

    public function show(Product $product): JsonResponse
    {
        abort_unless($product->is_active, 404);

        return response()->json(['data' => $this->present($product)]);
    }

    public function reviews(Product $product): JsonResponse
    {
        $reviews = ShopReview::with('user')
            ->where('product_id', $product->id)
            ->latest()
            ->limit(30)
            ->get()
            ->map(fn (ShopReview $review) => [
                'id' => $review->id,
                'rating' => $review->rating,
                'title' => $review->title,
                'body' => $review->body,
                'author' => $review->user?->name ?? 'Collector',
                'created_at' => $review->created_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $reviews, 'meta' => $this->summary($product->id)]);
    }

    public function storeReview(Request $request, Product $product): JsonResponse
    {
        abort_unless($product->is_active, 404);

        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:140'],
            'body' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $review = ShopReview::updateOrCreate(
            ['product_id' => $product->id, 'user_id' => $request->user()->id],
            $data,
        );

        return response()->json(['data' => ['id' => $review->id], 'meta' => $this->summary($product->id)], 201);
    }

    public function purchase(Request $request, Product $product): JsonResponse
    {
        return $this->checkoutItems($request, [['slug' => $product->slug, 'quantity' => (int) $request->input('quantity', 1)]]);
    }

    /**
     * Cart checkout: one paid ShopOrder per line, all in a single transaction.
     */
    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.slug' => ['required', 'string'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        return $this->checkoutItems($request, $data['items']);
    }

    private function checkoutItems(Request $request, array $items): JsonResponse
    {
        $lines = [];
        $total = 0;

        try {
            DB::transaction(function () use ($items, $request, &$lines, &$total): void {
                foreach ($items as $item) {
                    /** @var Product $product */
                    $product = Product::where('slug', $item['slug'])->lockForUpdate()->firstOrFail();
                    $quantity = (int) $item['quantity'];

                    if (! $product->is_active || $product->stock < $quantity) {
                        abort(409, 'Only '.$product->stock.' left of '.$product->title.'.');
                    }

                    $order = ShopOrder::create([
                        'reference' => 'SHOP-'.Str::upper(Str::random(8)),
                        'user_id' => $request->user()->id,
                        'product_id' => $product->id,
                        'status' => 'paid',
                        'quantity' => $quantity,
                        'unit_price_minor' => $product->price_minor,
                        'total_minor' => $product->price_minor * $quantity,
                        'currency' => $product->currency,
                    ]);

                    $product->decrement('stock', $quantity);

                    $lines[] = [
                        'reference' => $order->reference,
                        'title' => $product->title,
                        'quantity' => $quantity,
                        'total_minor' => $order->total_minor,
                        'currency' => $order->currency,
                    ];
                    $total += $order->total_minor;
                }
            });
        } catch (HttpException $exception) {
            return response()->json(['message' => $exception->getMessage(), 'code' => 'OUT_OF_STOCK'], 409);
        }

        return response()->json([
            'data' => [
                'items' => $lines,
                'total_minor' => $total,
                'currency' => 'CAD',
                'reference' => $lines[0]['reference'] ?? null,
            ],
        ], 201);
    }

    public function orders(Request $request): JsonResponse
    {
        $orders = ShopOrder::with('product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn (ShopOrder $order) => [
                'reference' => $order->reference,
                'title' => $order->product?->title,
                'slug' => $order->product?->slug,
                'quantity' => $order->quantity,
                'total_minor' => $order->total_minor,
                'currency' => $order->currency,
                'status' => $order->status,
                'created_at' => $order->created_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $orders]);
    }
}
