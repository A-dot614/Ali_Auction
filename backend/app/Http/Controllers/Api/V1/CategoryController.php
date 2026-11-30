<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::active()
            ->with('children')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return ApiResponse::collection(CategoryResource::collection($categories));
    }
}
