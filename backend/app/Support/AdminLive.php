<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

final class AdminLive
{
    // A wake-up only. The database remains authoritative, even if the marker
    // is inaccessible or the frontend runs on a different host.
    public static function signal(): void
    {
        DB::afterCommit(static function () {
            once(static fn () => @file_put_contents(
                storage_path('framework/admin-live.signal'), (string) hrtime(true), LOCK_EX
            ));
        });
    }
}
