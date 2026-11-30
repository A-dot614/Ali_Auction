<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Demo accounts must be seeded explicitly with
        // `php artisan db:seed --class=DemoDataSeeder` in non-production
        // environments. They are never part of the default seeder.
        $this->call([
            RolePermissionSeeder::class,
        ]);
    }
}
