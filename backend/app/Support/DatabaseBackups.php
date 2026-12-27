<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use RuntimeException;
use ZipArchive;

final class DatabaseBackups
{
    private const NAME = '/\Aleads-\d{8}-\d{6}-[a-f0-9]{12}\.zip\z/';

    public function all(): array
    {
        $directory = config('backups.directory');
        if (! is_dir($directory)) {
            return [];
        }

        return collect(File::files($directory))
            ->filter(fn ($file) => ! $file->isLink() && preg_match(self::NAME, $file->getFilename()))
            ->sortByDesc(fn ($file) => $file->getFilename())
            ->map(fn ($file) => $this->info($file->getPathname()))->values()->all();
    }

    private function info(string $path): array
    {
        return ['name' => basename($path), 'bytes' => filesize($path), 'created_at' => gmdate('c', filemtime($path))];
    }

    public function path(string $name): string
    {
        $path = config('backups.directory').DIRECTORY_SEPARATOR.$name;
        abort_unless(preg_match(self::NAME, $name) && ! is_link($path) && is_file($path), 404);

        return $path;
    }

    public function create(): array
    {
        $password = (string) config('backups.password');
        if (strlen($password) < 20 || ! class_exists(ZipArchive::class) || ! ZipArchive::isEncryptionMethodSupported(ZipArchive::EM_AES_256)) {
            throw new RuntimeException('Configure LEADS_BACKUP_PASSWORD and enable PHP ZIP with AES support.');
        }
        $directory = config('backups.directory');
        File::ensureDirectoryExists($directory, 0700);
        $base = $directory.DIRECTORY_SEPARATOR.'leads-'.gmdate('Ymd-His').'-'.bin2hex(random_bytes(6));
        $lock = fopen($directory.DIRECTORY_SEPARATOR.'.lock', 'c');
        if (! flock($lock, LOCK_EX | LOCK_NB)) {
            fclose($lock);
            throw new RuntimeException('Another backup is running.');
        }

        try {
            $entry = $this->export($base.'.dump');
            $this->encrypt($base.'.dump', $entry, $base.'.part', $password);
            // Make only a complete, readable backup visible to administrators.
            rename($base.'.part', $base.'.zip');

            return $this->info($base.'.zip');
        } finally {
            File::delete([$base.'.dump', $base.'.part']);
            fclose($lock);
        }
    }

    private function export(string $target): string
    {
        $db = DB::connection();
        if ($db->getDriverName() === 'sqlite') {
            $db->statement('VACUUM INTO ?', [$target]);

            return 'leads.sqlite';
        }
        if ($db->getDriverName() !== 'mysql') {
            throw new RuntimeException('Unsupported database driver.');
        }
        $options = $db->getConfig();
        $address = empty($options['unix_socket'])
            ? ['--host='.$options['host'], '--port='.$options['port'], '--protocol=tcp']
            : ['--socket='.$options['unix_socket']];
        Process::env(['MYSQL_PWD' => (string) $options['password']])->timeout(120)->run([
            config('backups.dump'), '--no-defaults', ...$address, '--user='.$options['username'],
            '--single-transaction', '--quick', '--skip-lock-tables', '--skip-extended-insert',
            '--max-allowed-packet=64M', '--default-character-set=utf8mb4', '--hex-blob',
            '--result-file='.$target, $db->getDatabaseName(),
        ])->throw();

        return 'leads.sql';
    }

    private function encrypt(string $source, string $entry, string $target, string $password): void
    {
        $zip = new ZipArchive;
        if (! is_file($source) || ! filesize($source) || $zip->open($target, ZipArchive::CREATE | ZipArchive::EXCL) !== true
            || ! $zip->addFile($source, $entry) || ! $zip->setEncryptionName($entry, ZipArchive::EM_AES_256, $password)
            || ! $zip->close()) {
            throw new RuntimeException('Could not encrypt the database backup.');
        }

        $check = new ZipArchive;
        if ($check->open($target, ZipArchive::RDONLY) !== true || ! $check->setPassword($password)
            || ($check->statName($entry)['encryption_method'] ?? null) !== ZipArchive::EM_AES_256) {
            throw new RuntimeException('Could not read back the encrypted backup.');
        }
        $stream = $check->getStream($entry);
        if (! $stream) {
            throw new RuntimeException('Could not open the backup data.');
        }
        $hash = hash_init('sha256');
        hash_update_stream($hash, $stream);
        fclose($stream);
        $check->close();
        if (hash_final($hash) !== hash_file('sha256', $source)) {
            throw new RuntimeException('Backup verification failed.');
        }
    }
}
