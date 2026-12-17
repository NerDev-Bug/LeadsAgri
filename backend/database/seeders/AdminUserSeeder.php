<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@leadsagri.test');

        $editor = User::firstOrNew(['email' => $email]);
        if (! $editor->exists) {
            $password = env('ADMIN_PASSWORD');
            if (! $password) {
                throw new \RuntimeException('Set ADMIN_PASSWORD before creating the administrator.');
            }
            $editor->name = env('ADMIN_NAME', 'LEADS Agri Admin');
            $editor->password = $password;
            $editor->is_admin = true;
            $editor->email_verified_at = now();
            $editor->save();
        }

        $this->command?->info("Admin account ready: {$email}");

        $owner = env('SUPERADMIN_EMAIL');
        if (! $owner) {
            return;
        }
        $password = env('SUPERADMIN_PASSWORD');
        if (! filter_var($owner, FILTER_VALIDATE_EMAIL) || strcasecmp($owner, $email) === 0 || strlen((string) $password) < 16) {
            throw new \RuntimeException('Use a separate superadmin email and a password of at least 16 characters.');
        }
        $user = User::firstOrNew(['email' => $owner]);
        if ($user->exists && ! $user->is_superadmin) {
            throw new \RuntimeException('The superadmin email is already in use by a different role.');
        }
        if (! $user->exists) {
            $user->name = 'LEADS Agri Superadmin';
            $user->password = $password;
            $user->is_admin = true;
            $user->is_superadmin = true;
            $user->save();
        }
    }
}
