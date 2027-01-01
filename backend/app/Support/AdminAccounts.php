<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

final class AdminAccounts
{
    public static function provision(?string $temporary = null, bool $adoptLocal = false): void
    {
        if ($adoptLocal && ! LocalDatabase::configured()) {
            throw new RuntimeException('The .test account migration is limited to the local Leads database.');
        }
        if ($temporary !== null && (strlen($temporary) < 8 || strlen($temporary) > 72)) {
            throw new RuntimeException('Use an initial password of 8 to 72 bytes.');
        }

        DB::transaction(function () use ($temporary, $adoptLocal) {
            foreach ([false, true] as $owner) {
                $email = config($owner ? 'admin.super_email' : 'admin.email');
                if (! filter_var($email, FILTER_VALIDATE_EMAIL) || config('admin.email') === config('admin.super_email')) {
                    throw new RuntimeException('Configure two different administrator email addresses.');
                }
                $account = User::where('email', $email)->lockForUpdate()->first();
                if ($account) {
                    if (! $account->matchesAdminRole() || $account->is_superadmin !== $owner) {
                        throw new RuntimeException('An existing account has the wrong role. Review it before proceeding.');
                    }

                    // Re-running setup or the seeder must never reset a chosen password.
                    continue;
                }

                if ($adoptLocal) {
                    $old = $owner ? 'superadmin@leadsagri.test' : 'admin@leadsagri.test';
                    $account = User::where('email', $old)->lockForUpdate()->first();
                    if ($account) {
                        if (! $account->is_admin || $account->is_superadmin !== $owner) {
                            throw new RuntimeException('Unexpected local account role.');
                        }
                        DB::table('sessions')->where('user_id', $account->id)->delete();
                        $account->tokens()->delete();
                        DB::table('password_reset_tokens')->where('email', $old)->delete();
                    }
                }
                $password = $temporary ?? env($owner ? 'SUPERADMIN_PASSWORD' : 'ADMIN_PASSWORD');
                if (! $temporary && (! is_string($password) || strlen($password) < 16 || strlen($password) > 72
                    || (app()->isProduction() && env('ADMIN_PASSWORD') === env('SUPERADMIN_PASSWORD')))) {
                    throw new RuntimeException('Use php artisan leads:admins before seeding, or supply separate strong private credentials.');
                }
                $account ??= new User;
                $account->name = $owner ? 'SuperAdmin' : config('admin.name');
                $account->email = $email;
                $account->password = Hash::make($password);
                $account->must_change_password = $temporary !== null;
                $account->is_admin = true;
                $account->is_superadmin = $owner;
                $account->email_verified_at = null;
                $account->remember_token = null;
                $account->save();
                AdminActivity::record($account->id, 'account', 'account', 'Provisioned administrator access');
            }
        });
    }
}
