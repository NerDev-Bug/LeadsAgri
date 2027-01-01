# LEADS Agri production release

Use a single HTTPS origin for Nuxt, Laravel and Sanctum. The examples assume Linux, PHP-FPM, MySQL, Node 24 and Nginx. Keep the two application directories and `site-focus.json` together. The full site has `enabled` set to `false` so the public forms and Inbox are available.

## Before the first release

1. Create a separate MySQL database and an application user limited to it. Keep a verified private backup of any existing production data. Use the current production database on upgrades. Avoid importing local sessions, test users and test inquiries.
2. Store the settings from `backend.env.example` in the private Laravel environment. Replace every sample hostname with the actual domain, then set the database credentials, a dedicated backup password of at least 20 characters, the dump binary and the SMTP credentials and sender. Use a provider that supports TLS. Preserve the same APP_KEY on each upgrade. Generate a new key only on a new installation.
3. Use the values in `frontend.env.example` at build time and as environment variables of the Node service. Only public origins belong in Nuxt's public settings. The server must be able to reach the HTTPS API. Keep the database, PHP-FPM and the Node port private.
4. Adapt `nginx.conf.example` to the release path, certificate files and FPM socket. Keep the repository, private storage, secrets and backups outside web roots. Configure persistent storage and writable Laravel cache directories. Set PHP upload and request limits to support 5 MB images.
5. Keep Facebook credentials blank until Page access is available. Manual reels continue to work.

## Live admin updates

Run the Node process from the frontend directory. Laravel writes a small change marker to `backend/storage/framework/admin-live.signal` after commits. The first sign-in creates it. Node watches the file's modification time and sends a generic notification to connected admin tabs. For a different directory layout, set the private Node variable `NUXT_ADMIN_SIGNAL` to the absolute path of that same file. The Node service needs directory traversal and file metadata access. Keep the marker outside public web roots.

Route `/admin/live-events` to Node and allow streaming without buffering or response caching. The route authenticates against `/api/user` and sends a heartbeat every 15 seconds. The browser checks revisions every 30 seconds as a safeguard. Without a shared marker or a working stream it checks every three seconds while visible. Open two admin sessions and confirm an update appears in both. Separate servers can use the same mounted marker or rely on the automatic background checks.

## Build in a new release directory

Run from the repository root with the production environment loaded. Install frontend build dependencies even when NODE_ENV is production.

```sh
(cd frontend && npm ci --include=dev && npm run typecheck && npm run build)
cd backend
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
composer check-platform-reqs --no-dev
php artisan migrate --force
```

For a new installation generate the key before migrating with `php artisan key:generate --force` if the environment file has no key. Provision the accounts with `php artisan leads:admins` in a private terminal. Enter the initial password at the hidden prompt. The command preserves existing passwords. Run `php artisan db:seed --force` only for a fresh installation. The initial content import reads the frontend source and its installed dependencies.

## Check before switching traffic

- Run `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache` and `php artisan leads:preflight` from the backend. Resolve every CHECK result. Verify mail delivery separately. A successful configuration check cannot confirm access to an SMTP account.
- Start a supervised Node service in the frontend directory using `node .output/server/index.mjs`. Reload PHP-FPM and validate Nginx with `nginx -t` before reloading it. Run `php artisan schedule:run` every minute in the backend for scheduled tasks.
- Restrict access to the release during verification. Check `/up`, `/api/health`, the homepage, sign-in, admin permissions, Inbox and upload paths. Exclude admin pages, authenticated API responses, Sanctum and Nuxt payloads containing session data from shared caches.
- Each named administrator signs in with the temporary password, enters the one-time email code within ten minutes and chooses a unique password of at least 15 characters. The temporary password cannot open the dashboard. Verify both accounts before public launch. Only local loopback development omits the email step.
- Keep the previous release for rollback. If checks fail, switch the web and Node services back together. Review schema compatibility before reverting any migration. Restore data only from a verified backup after accounting for new submissions.

The production check reads configuration and the database. It does not send email, make a backup or publish content. Review Laravel's [deployment guide](https://laravel.com/docs/12.x/deployment), [Sanctum SPA configuration](https://laravel.com/docs/12.x/sanctum) and the [Nuxt Node server guide](https://nuxt.com/docs/4.x/getting-started/deployment) for host-specific changes.
