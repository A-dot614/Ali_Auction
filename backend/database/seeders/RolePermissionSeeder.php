<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's roles and permissions.
     */
    public function run(): void
    {
        $permissionSlugs = [
            'orders.read_all',
            'payments.manage',
            'listings.manage_all',
            'listings.moderate',
            'sellers.manage_all',
            'disputes.manage',
            'users.manage',
            'audit.read',
            'refunds.issue',
        ];

        $permissions = [];

        foreach ($permissionSlugs as $slug) {
            $permissions[$slug] = Permission::firstOrCreate(
                ['slug' => $slug],
                ['name' => ucfirst(str_replace(['.', '_'], ' ', $slug))],
            );
        }

        $rolePermissions = [
            'buyer' => [],
            'seller' => [],
            'moderator' => ['listings.moderate', 'listings.manage_all', 'sellers.manage_all', 'disputes.manage'],
            'support' => ['disputes.manage', 'orders.read_all'],
            'finance' => ['payments.manage', 'refunds.issue', 'orders.read_all'],
            'admin' => array_values($permissionSlugs),
            'super_admin' => array_values($permissionSlugs),
        ];

        foreach ($rolePermissions as $slug => $slugs) {
            $role = Role::firstOrCreate(
                ['slug' => $slug],
                ['name' => ucfirst(str_replace('_', ' ', $slug))],
            );

            $role->permissions()->sync(
                collect($slugs)->map(fn (string $permissionSlug): int => $permissions[$permissionSlug]->id)->all(),
            );
        }
    }
}
