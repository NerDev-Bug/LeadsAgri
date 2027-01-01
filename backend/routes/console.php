<?php

use App\Support\AdminAccounts;
use App\Support\DatabaseBackups;
use App\Support\FacebookReels;
use App\Support\LocalDatabase;
use App\Support\ReelThumbnail;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('leads:admins {--adopt-local : Retain the two original local test account IDs}', function () {
    $temporary = $this->secret('Temporary administrator password');
    if (! is_string($temporary) || $temporary === '') {
        $this->error('A temporary password is required.');

        return 1;
    }
    AdminAccounts::provision($temporary, (bool) $this->option('adopt-local'));
    $this->info('Administrator accounts ready. Existing passwords were preserved.');
})->purpose('Provision missing administrators and require first sign-in setup');

Artisan::command('leads:sync-reels', function (FacebookReels $reels, ReelThumbnail $covers) {
    $count = $reels->sync($covers);
    $this->info("Facebook reels available on the homepage: {$count}");
})->purpose('Sync published LEADS Agri Facebook reels and local covers');

Schedule::command('leads:sync-reels')->everyFifteenMinutes()
    ->when(fn () => FacebookReels::configured())->withoutOverlapping(30);

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('leads:database {action=start}', function () {
    match ($this->argument('action')) {
        'start' => LocalDatabase::start(),
        'stop' => LocalDatabase::stop(),
        default => throw new InvalidArgumentException('Choose start or stop.'),
    };
    $this->info($this->argument('action') === 'start' ? 'Leads database ready.' : 'Shutdown requested.');
})->purpose('Start or cleanly stop the local Leads database on Windows');

Artisan::command('leads:backup', function (DatabaseBackups $backups) {
    $backup = $backups->create();
    $this->info('Verified backup saved to '.$backups->path($backup['name']));
})->purpose('Create an encrypted backup of the configured database');
