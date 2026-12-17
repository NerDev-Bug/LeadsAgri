<?php

namespace App\Providers;

use App\Models\User;
use App\Support\LocalDatabase;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('manage-backups', fn (User $user) => $user->is_admin && $user->is_superadmin);

        if ($this->app->runningConsoleCommand('serve') && LocalDatabase::configured()) {
            LocalDatabase::start();
        }
    }
}
