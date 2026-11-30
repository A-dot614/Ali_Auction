<?php

namespace App\Http;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Context;

class ApiResponse
{
    /**
     * @param  array<string, mixed>  $meta
     */
    public static function data(mixed $data, array $meta = [], int $status = 200): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'meta' => array_merge(['request_id' => Context::get('request_id')], $meta),
        ], $status);
    }

    public static function resource(JsonResource $resource, array $meta = []): JsonResponse
    {
        return self::data($resource->resolve(request()), $meta);
    }

    public static function collection(AnonymousResourceCollection|LengthAwarePaginator $collection, array $meta = []): JsonResponse
    {
        if ($collection instanceof LengthAwarePaginator) {
            return self::data($collection->items(), array_merge($meta, [
                'pagination' => [
                    'current_page' => $collection->currentPage(),
                    'last_page' => $collection->lastPage(),
                    'per_page' => $collection->perPage(),
                    'total' => $collection->total(),
                ],
            ]));
        }

        $paginator = $collection->resource;

        if ($paginator instanceof LengthAwarePaginator) {
            return self::data($collection->items(), array_merge($meta, [
                'pagination' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
            ]));
        }

        return self::data($collection->resolve(request()), $meta);
    }

    public static function message(string $message, array $meta = [], int $status = 200): JsonResponse
    {
        return self::data(['message' => $message], $meta, $status);
    }
}
