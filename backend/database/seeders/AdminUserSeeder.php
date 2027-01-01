<?php

namespace Database\Seeders;

use App\Support\AdminAccounts;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        AdminAccounts::provision();
    }
}
