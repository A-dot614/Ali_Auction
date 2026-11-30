<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ShopProductSeeder extends Seeder
{
    public function run(): void
    {
        $items = json_decode((string) file_get_contents(database_path('data/shop.json')), true);

        $descriptions = [
            'archival-coin-capsules-25' => 'Inert, acid-free capsules with foam inserts sized for Canadian dollars and large cents. Twenty-five pieces, crystal clear and stackable.',
            'premium-card-sleeves-100' => 'Archival-safe, PVC-free sleeves with a soft matte finish. Sized for standard 35pt cards and graded slabs alike.',
            'museum-glass-display-frame' => 'Anti-reflective museum glass with 99% UV protection, acid-free mat and a solid oak moulding. Ready to hang or stand.',
            'leather-camera-strap' => 'Full-grain vegetable-tanned leather with solid brass hardware and a soft neck pad. Fits every standard lug.',
            'jewellery-presentation-box' => 'Velvet-covered box with a satin lining and a hidden ribbon pull. Ideal for pendants, rings and watches.',
            'canadian-auction-catalogue' => 'Two hundred pages of Canadian lots, realised prices and collector notes from the 2026 season. Printed in Ontario on recycled stock.',
            'uv-protective-art-sleeve' => 'Rigid, archival sleeve with a UV-filtering front for A2 prints. Ships flat, holds two works back to back.',
            'collector-shipping-kit' => 'Five double-wall boxes, foam wrap, tissue and fragile labels — everything needed to ship a fragile lot safely.',
        ];

        foreach ($items as $item) {
            Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'title' => $item['title'],
                    'description' => $descriptions[$item['slug']] ?? 'Quality supplies for Canadian collectors.',
                    'category' => $item['category'],
                    'currency' => 'CAD',
                    'price_minor' => $item['price'],
                    'compare_at_minor' => $item['compare'],
                    'image_path' => 'shop/'.$item['slug'].'.svg',
                    'stock' => 40,
                    'is_active' => true,
                ],
            );
        }
    }
}
