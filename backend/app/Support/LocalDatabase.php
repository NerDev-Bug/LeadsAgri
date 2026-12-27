<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Process;
use RuntimeException;

// Only the workspace's Windows development instance is managed here.
final class LocalDatabase
{
    private static function directory(): string
    {
        return storage_path('app/private/leads-db');
    }

    public static function configured(): bool
    {
        $mysql = config('database.connections.mysql');

        return PHP_OS_FAMILY === 'Windows' && app()->environment('local')
            && config('database.default') === 'mysql' && empty($mysql['url'])
            && $mysql['host'] === '127.0.0.1' && (int) $mysql['port'] === 3307
            && $mysql['database'] === 'leads' && is_file(self::directory().'/my.ini');
    }

    public static function start(): void
    {
        if (! self::configured()) {
            throw new RuntimeException('This command needs the local leads database on 127.0.0.1 port 3307.');
        }

        if (! self::listening()) {
            self::launch(self::directory());
            for ($i = 0; $i < 20 && ! self::listening(); $i++) {
                usleep(250000);
            }
        }
        self::verify();
    }

    private static function launch(string $dir): void
    {
        Process::path($dir)->timeout(15)->run([
            'powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
            '$ErrorActionPreference = "Stop"; $bin = if ($env:MYSQL_BIN) { $env:MYSQL_BIN } else { "C:\xampp\mysql\bin" }; '
            .'Start-Process -FilePath (Join-Path $bin "mysqld.exe") -WorkingDirectory $PWD.Path -WindowStyle Hidden '
            .'-ArgumentList "--defaults-file=my.ini","--standalone","--bind-address=127.0.0.1","--max-allowed-packet=32M","--log-error=leads.log"',
        ])->throw();
    }

    private static function listening(): bool
    {
        $socket = @fsockopen('127.0.0.1', 3307, $errno, $message, 0.25);
        if (! $socket) {
            return false;
        }
        fclose($socket);

        return true;
    }

    private static function verify(): void
    {
        $server = DB::selectOne('SELECT @@datadir AS folder, @@innodb_force_recovery AS recovery');
        if (strcasecmp((string) realpath($server->folder), (string) realpath(self::directory())) !== 0 || $server->recovery) {
            throw new RuntimeException('Port 3307 is not serving the expected local database. Check the instance before continuing.');
        }
    }

    public static function stop(): void
    {
        if (! self::configured()) {
            throw new RuntimeException('Only the local leads database can be stopped.');
        }
        if (self::listening()) {
            self::verify();
            DB::connection()->getPdo()->exec('SHUTDOWN');
        }
    }
}
