<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\DatabaseBackups;
use Throwable;

class BackupController extends Controller
{
    public function index(DatabaseBackups $backups)
    {
        return response()->json($backups->all())->header('Cache-Control', 'private, no-store');
    }

    public function store(DatabaseBackups $backups)
    {
        try {
            return response()->json($backups->create(), 201)->header('Cache-Control', 'private, no-store');
        } catch (Throwable $error) {
            report($error);

            return response()->json(['message' => 'Backup failed. Check the backup configuration, storage space and server log before retrying.'], 503);
        }
    }

    public function download(DatabaseBackups $backups, string $name)
    {
        return response()->download($backups->path($name), $name, [
            'Content-Type' => 'application/zip',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
