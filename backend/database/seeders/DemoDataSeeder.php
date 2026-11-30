<?php

namespace Database\Seeders;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Coupon;
use App\Models\PaymentMethod;
use App\Models\Category;
use App\Models\Listing;
use App\Models\ListingImage;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Models\WatchlistItem;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed a realistic Canadian auction marketplace for local development.
     */
    public function run(): void
    {
        if (app()->isProduction() && ! (bool) config('auction.allow_demo_seeding')) {
            throw new \RuntimeException(
                'Demo accounts cannot be seeded in production. Set ALLOW_DEMO_SEEDING=true only on isolated test systems.'
            );
        }

        $password = Hash::make('password');
        $now = now();

        $admin = User::firstOrCreate(
            ['email' => 'admin@example.test'],
            ['name' => 'Demo Admin', 'password' => $password, 'status' => 'active', 'email_verified_at' => $now],
        );
        $admin->roles()->sync([Role::where('slug', 'admin')->firstOrFail()->id]);

        $buyer = User::firstOrCreate(
            ['email' => 'buyer@example.test'],
            ['name' => 'Demo Buyer', 'password' => $password, 'status' => 'active', 'email_verified_at' => $now],
        );
        $buyer->roles()->sync([Role::where('slug', 'buyer')->firstOrFail()->id]);

        $extraBidders = [];
        $bidderNames = ['Amara Okafor', 'Liam Tremblay', 'Sofia Marchetti', 'Noah Fitzgerald', 'Priya Raman'];

        foreach ($bidderNames as $index => $name) {
            $user = User::firstOrCreate(
                ['email' => 'bidder'.($index + 1).'@example.test'],
                ['name' => $name, 'password' => $password, 'status' => 'active', 'email_verified_at' => $now],
            );
            $user->roles()->sync([Role::where('slug', 'buyer')->firstOrFail()->id]);
            $extraBidders[] = $user;
        }

        $sellerSeeds = [
            ['name' => 'Maritime Coin Co.', 'email' => 'coins@example.test', 'city' => 'Halifax', 'province' => 'NS'],
            ['name' => 'Prairie Pickers', 'email' => 'prairie@example.test', 'city' => 'Regina', 'province' => 'SK'],
            ['name' => 'Northern Lights Gallery', 'email' => 'gallery@example.test', 'city' => 'Sudbury', 'province' => 'ON'],
            ['name' => 'Maple Leaf Sports Vault', 'email' => 'sports@example.test', 'city' => 'Toronto', 'province' => 'ON'],
            ['name' => 'Vancouver Camera House', 'email' => 'cameras@example.test', 'city' => 'Vancouver', 'province' => 'BC'],
            ['name' => 'Demo Collectibles', 'email' => 'seller@example.test', 'city' => 'Toronto', 'province' => 'ON'],
        ];

        $sellers = [];

        foreach ($sellerSeeds as $index => $seed) {
            $sellerUser = User::firstOrCreate(
                ['email' => $seed['email']],
                ['name' => $seed['name'], 'password' => $password, 'status' => 'active', 'email_verified_at' => $now],
            );
            $sellerUser->roles()->sync([Role::where('slug', 'seller')->firstOrFail()->id]);

            $seller = SellerProfile::firstOrCreate(
                ['user_id' => $sellerUser->id],
                [
                    'seller_type' => 'business',
                    'legal_name' => $seed['name'].' Ltd.',
                    'store_name' => $seed['name'],
                    'store_slug' => str($seed['name'])->slug()->value(),
                    'description' => 'Verified Canadian seller shipping across all ten provinces. Every lot is described honestly and packed with care.',
                    'status' => 'active',
                ],
            );

            $seller->forceFill(['verification_status' => 'verified'])->save();

            $sellers[] = $seller;
        }

        $freePlan = SubscriptionPlan::firstOrCreate(
            ['code' => 'free'],
            [
                'name' => 'Starter',
                'price_minor' => 0,
                'billing_interval' => 'month',
                'monthly_listing_limit' => 5,
                'is_active' => true,
            ],
        );

        SubscriptionPlan::firstOrCreate(
            ['code' => 'pro'],
            [
                'name' => 'Professional',
                'price_minor' => 2900,
                'billing_interval' => 'month',
                'monthly_listing_limit' => 100,
                'is_active' => true,
            ],
        );

        foreach ($sellers as $seller) {
            $seller->subscription()->firstOrCreate([
                'subscription_plan_id' => $freePlan->id,
                'status' => 'active',
            ]);
        }

        $catalogue = json_decode((string) file_get_contents(database_path('data/catalogue.json')), true);

        $categories = [];

        foreach ($catalogue['categories'] as $index => $category) {
            $categories[$category['slug']] = Category::firstOrCreate(
                ['slug' => $category['slug']],
                ['name' => $category['name'], 'is_active' => true, 'sort_order' => $index],
            );
        }

        foreach ($catalogue['lots'] as $index => $lot) {
            $seller = $sellers[$index % count($sellers)];

            $listing = Listing::firstOrCreate(
                ['slug' => $lot['slug']],
                [
                    'seller_id' => $seller->id,
                    'category_id' => $categories[$lot['cat']]->id,
                    'title' => $lot['title'],
                    'description' => $lot['desc'],
                    'condition' => $lot['condition'],
                    'status' => 'published',
                    'currency' => 'CAD',
                    'location_city' => $lot['city'],
                    'location_province' => $lot['prov'],
                    'location_postal_prefix' => null,
                    'shipping_available' => true,
                    'pickup_available' => true,
                    'shipping_cost_minor' => 1800,
                    'published_at' => $now->copy()->subDays(2),
                ],
            );

            ListingImage::firstOrCreate(
                ['listing_id' => $listing->id, 'sort_order' => 0],
                [
                    'path' => 'demo/'.$lot['slug'].'.svg',
                    'alt_text' => $lot['title'],
                    'mime_type' => 'image/svg+xml',
                    'size_bytes' => 4096,
                ],
            );

            $startingMinor = (int) $lot['start'] * 100;
            $increment = match (true) {
                $startingMinor < 10000 => 200,
                $startingMinor < 50000 => 500,
                $startingMinor < 200000 => 2500,
                default => 5000,
            };

            $bidCount = (int) $lot['bids'];
            $endsAt = $now->copy()->addHours((int) $lot['ends_h']);

            $auction = Auction::firstOrCreate(
                ['listing_id' => $listing->id],
                [
                    'status' => 'active',
                    'currency' => 'CAD',
                    'starting_price_minor' => $startingMinor,
                    'reserve_price_minor' => $lot['reserve'] === null ? null : (int) $lot['reserve'] * 100,
                    'current_price_minor' => $startingMinor,
                    'bid_increment_minor' => $increment,
                    'extension_count' => 0,
                    'starts_at' => $now->copy()->subDay(),
                    'ends_at' => $endsAt,
                    'original_ends_at' => $endsAt,
                ],
            );

            if ($auction->bids()->exists()) {
                continue;
            }

            $amount = $startingMinor;
            $winningBid = null;

            for ($i = 0; $i < $bidCount; $i++) {
                $amount += $increment;
                $bidder = $extraBidders[($index + $i) % count($extraBidders)];

                $winningBid = Bid::create([
                    'auction_id' => $auction->id,
                    'bidder_user_id' => $bidder->id,
                    'amount_minor' => $amount,
                    'currency' => 'CAD',
                    'bid_type' => 'manual',
                    'request_id' => 'seed-'.$auction->id.'-'.$i,
                    'accepted_at' => $now->copy()->subMinutes(max(1, ($bidCount - $i) * 17)),
                ]);
            }

            $auction->forceFill([
                'current_price_minor' => $winningBid?->amount_minor ?? $startingMinor,
                'winning_bid_id' => $winningBid?->id,
            ])->save();
        }

        $watched = Listing::query()->inRandomOrder()->limit(3)->pluck('id');

        foreach ($watched as $listingId) {
            $auction = Auction::where('listing_id', $listingId)->first();

            if ($auction === null) {
                continue;
            }

            WatchlistItem::firstOrCreate([
                'user_id' => $buyer->id,
                'auction_id' => $auction->id,
            ]);
        }

        // eBay-style options: Buy It Now prices and best offers on live lots.
        Auction::whereIn('status', ['scheduled', 'active', 'extended'])->get()->each(function (Auction $auction): void {
            $auction->forceFill([
                'buy_now_price_minor' => (int) round($auction->starting_price_minor * 1.45) + 500,
                'allow_offers' => true,
            ])->save();
        });

        Coupon::firstOrCreate(
            ['code' => 'WELCOME10'],
            [
                'type' => 'percent',
                'value' => 10,
                'min_order_minor' => 5000,
                'max_uses' => 500,
                'is_active' => true,
            ],
        );

        Coupon::firstOrCreate(
            ['code' => 'SAVE20'],
            [
                'type' => 'fixed',
                'value' => 2000,
                'min_order_minor' => 20000,
                'max_uses' => 200,
                'is_active' => true,
            ],
        );

        PaymentMethod::firstOrCreate(
            ['user_id' => $buyer->id, 'last4' => '4242'],
            [
                'brand' => 'visa',
                'exp_month' => 12,
                'exp_year' => (int) now()->addYears(3)->format('Y'),
                'holder_name' => $buyer->name,
                'billing_postal' => 'M5V 2T6',
                'token' => 'pm_demo_seeded_4242',
                'is_default' => true,
            ],
        );

        $this->call(ShopProductSeeder::class);
    }
}
