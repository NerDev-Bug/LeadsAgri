<?php

namespace App\Providers;

use App\Models\ContentArchive;
use App\Models\User;
use App\Support\AdminActivity;
use App\Support\LocalDatabase;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Event;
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
        Gate::define('manage-backups', fn (User $user) => $user->canAccessAdmin() && $user->is_superadmin);

        Event::listen(Login::class, function (Login $event) {
            if ($event->user->is_admin) {
                AdminActivity::record($event->user->id, 'account', 'account', 'Signed in');
            }
        });
        Event::listen(Logout::class, function (Logout $event) {
            if ($event->user?->is_admin) {
                AdminActivity::record($event->user->id, 'account', 'account', 'Signed out');
            }
        });
        Event::listen(Failed::class, function (Failed $event) {
            if (! $event->user || $event->user->is_admin) {
                AdminActivity::record($event->user?->id, 'failed', 'account', 'Failed sign-in attempt');
            }
        });
        ContentArchive::created(function (ContentArchive $entry) {
            AdminActivity::record($entry->archived_by, 'archive', $entry->module, 'Archived '.strtolower($entry->kind), $entry->label);
        });

        if ($this->app->runningConsoleCommand('serve') && LocalDatabase::configured()) {
            LocalDatabase::start();
        }
    }
}
