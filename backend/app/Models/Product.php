<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'slug', 'title', 'description', 'category', 'currency', 'price_minor',
        'compare_at_minor', 'image_path', 'stock', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price_minor' => 'integer',
            'compare_at_minor' => 'integer',
            'stock' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
