<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class SeedDemoAccounts extends Command
{
    protected $signature = 'ali:demo-accounts {--with-data : Also seed the full demo catalogue}';

    protected $description = 'Create the demo admin, buyer and seller accounts and print their credentials';

    public function handle(): int
    {
        if (app()->isProduction()) {
            $this->error('Demo accounts are disabled in production.');

            return self::FAILURE;
        }

        $this->call('db:seed', ['--class' => \Database\Seeders\DemoAccountsSeeder::class, '--force' => true]);

        if ($this->option('with-data')) {
            $this->call('db:seed', ['--class' => \Database\Seeders\DemoDataSeeder::class, '--force' => true]);
        }

        $this->newLine();
        $this->info('Demo logins (password: password)');
        $this->table(['Role', 'Email', 'Password'], [
            ['Admin', 'admin@example.test', 'password'],
            ['Seller', 'seller@example.test', 'password'],
            ['Buyer', 'buyer@example.test', 'password'],
        ]);

        return self::SUCCESS;
    }
}
