<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\Process\ExecutableFinder;
use Throwable;
use ZipArchive;

final class ProductionCheck extends Command
{
    protected $signature = 'leads:preflight';

    protected $description = 'Check production prerequisites without sending mail or modifying records';

    public function handle(): int
    {
        $url = (string) config('app.url');
        $host = parse_url($url, PHP_URL_HOST);
        $mail = config('mail.default');
        $mysql = config('database.connections.mysql');
        $dump = config('backups.dump');
        $checks = [
            'Production environment with debug disabled' => app()->isProduction() && ! config('app.debug'),
            'Application key configured' => filled(config('app.key')),
            'HTTPS application origin' => $host && $url === 'https://'.$host && ! in_array($host, ['localhost', '127.0.0.1'], true)
                && ! str_ends_with($host, '.example') && ! str_ends_with($host, '.test'),
            'Same origin for Nuxt, CORS and Sanctum' => config('cors.allowed_origins') === [$url]
                && config('cors.supports_credentials') && config('sanctum.stateful') === [$host],
            'Secure, encrypted database sessions' => config('session.driver') === 'database'
                && config('session.encrypt') && config('session.secure') && config('session.http_only')
                && in_array(config('session.same_site'), ['lax', 'strict'], true)
                && in_array(config('session.domain'), [null, $host], true),
            'Persistent rate limiter and scheduler cache' => in_array(config('cache.default'), ['database', 'redis'], true),
            'Dedicated MySQL account' => config('database.default') === 'mysql'
                && ! in_array(strtolower($mysql['username'] ?? ''), ['', 'root'], true) && filled($mysql['password']),
            'Administrator role addresses' => config('admin.email') === 'admin@leadsagri.com'
                && config('admin.super_email') === 'super.admin@leadsagri.com',
            'Verification email transport and sender' => in_array($mail, ['smtp', 'postmark', 'ses', 'resend', 'mailgun'], true)
                && ($mail !== 'smtp' || (filled(config('mail.mailers.smtp.host'))
                    && filled(config('mail.mailers.smtp.username')) && filled(config('mail.mailers.smtp.password'))))
                && filter_var(config('mail.from.address'), FILTER_VALIDATE_EMAIL)
                && ! str_ends_with(config('mail.from.address'), '@example.com'),
            'Encrypted backups and database dump tooling' => strlen((string) config('backups.password')) >= 20
                && class_exists(ZipArchive::class) && ZipArchive::isEncryptionMethodSupported(ZipArchive::EM_AES_256)
                && (is_executable($dump) || (new ExecutableFinder)->find($dump)),
            'Writable framework paths' => is_writable(storage_path()) && is_writable(base_path('bootstrap/cache')),
            'Inbox enabled' => ! config('site.enabled'),
        ];

        try {
            $checks['All database migrations applied'] = ! array_diff(
                array_keys(app('migrator')->getMigrationFiles(database_path('migrations'))),
                app('migration.repository')->getRan()
            );
            $checks['Content and Inbox storage ready'] = Schema::hasColumns('inquiries', ['version', 'assigned_to', 'follow_up_on'])
                && Schema::hasTable('admin_activities') && DB::table('site_contents')->where('key', 'studio')->exists();
            $admins = User::where('is_admin', true)->get();
            $checks['Exactly two administrators with matching roles'] = $admins->count() === 2
                && $admins->every(fn ($u) => $u->matchesAdminRole()) && $admins->where('is_superadmin', true)->count() === 1;
            if ($admins->contains('must_change_password', true)) {
                $this->warn('First sign-in setup pending. Verify mail delivery for each administrator before public launch.');
            }
        } catch (Throwable) {
            $checks['Database connection and schema'] = false;
        }

        foreach ($checks as $name => $ok) {
            $ok ? $this->info('[OK] '.$name) : $this->error('[CHECK] '.$name);
        }
        $this->line('This check does not contact the mail provider or verify public TLS, DNS, or backup recovery.');

        return in_array(false, $checks, true) ? self::FAILURE : self::SUCCESS;
    }
}
