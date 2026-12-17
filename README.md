# Leads Agri

The Leads Agri site uses a Laravel API in `backend` and a Nuxt app in `frontend`.

| App | Stack | URL |
| --- | --- | --- |
| Frontend | Nuxt 4, Vue 3, TypeScript, Tailwind CSS 4, SSR | http://localhost:3000 |
| Backend | Laravel 12, Sanctum, PHP 8.2 | http://localhost:8000 |

Laravel 13 is the newest major release, and it requires PHP 8.3 or newer. This machine’s XAMPP PHP is 8.2.12, so the API uses Laravel 12.74 (the newest Laravel release that runs on PHP 8.2) with Sanctum 4.

## Prerequisites

- [XAMPP](https://www.apachefriends.org/) with PHP 8.2 and MySQL/MariaDB
- [Composer](https://getcomposer.org/)
- Node.js 22 and npm (Nuxt 4.7 prefers Node `^22.22.3`)

PHP, Composer, and Node need to be on your `PATH`. XAMPP’s PHP is typically `C:\xampp\php`.

## 1. Start MySQL and create leads

**This workstation** uses a project-local XAMPP MariaDB instance on `127.0.0.1:3307`. The original XAMPP service on port 3306 was failing during connection setup. Its `app_db` and the earlier damaged `leads-mysql` directory are preserved separately. The active instance uses `backend/storage/app/private/leads-db`. Never clear this directory with test or cache files.

On this Windows workstation, `php artisan serve` starts the configured local database if it is stopped. Run `.\backend\start-leads.cmd` from the repository root to start it independently or verify the current connection. After stopping both apps, use `.\backend\start-leads.cmd stop` for a clean shutdown. Avoid forcibly terminating the database process. See [Database backups](#database-backups) for recovery.

**On another workstation**, start MySQL in XAMPP and use the usual port 3306. Create the database once, using the appropriate port and credentials.

```powershell
& "C:\xampp\mysql\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS leads CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
```

For a migration from another installation, back up the source database and import its tables into an empty `leads` before migrating and seeding. Keep its application key and legacy upload files. The seeder preserves existing users and published modules.

## 2. Environment variables

### Backend — `backend/.env`

Copy `backend/.env.example` to `backend/.env` if you do not already have one, then generate a key:

```powershell
cd backend
copy .env.example .env
php artisan key:generate
```

Database and Sanctum values:

```dotenv
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=leads
DB_USERNAME=root
DB_PASSWORD=

SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

Use `DB_PORT=3307` for the project-local instance. `DB_PASSWORD` is intentionally blank for XAMPP’s default `root` account. If you set a MySQL password, put it here.

### Frontend — `frontend/.env`

```dotenv
NUXT_PUBLIC_API_BASE=http://localhost:8000
NUXT_PUBLIC_SANCTUM_BASE_URL=http://localhost:8000
NUXT_SANCTUM_BASE_URL=http://localhost:8000
```

`NUXT_PUBLIC_API_BASE` is exposed as `runtimeConfig.public.apiBase`. The two Sanctum variables point cookie authentication at the same API during server rendering and in the browser. Open the site at `http://localhost:3000` (not `127.0.0.1`) so the origin matches Sanctum and CORS.

## 3. Install dependencies

Dependencies are already installed in this workspace. On a fresh clone:

```powershell
cd backend
composer install

cd ..\frontend
npm install
```

## 4. Set up the database

Set `ADMIN_EMAIL`, `ADMIN_NAME` and a private `ADMIN_PASSWORD` in `backend/.env`. To provision a superadmin, also set `SUPERADMIN_EMAIL` to a separate address and choose a unique `SUPERADMIN_PASSWORD` of at least 16 characters. Reseeding preserves account passwords and refuses to promote an existing administrator. Keep credentials out of Git.

After installing dependencies in both apps, run these commands from the repository root.

```powershell
cd backend
php artisan migrate --seed
```

The seed step uses Node and Vue to read the same starter content as the editor. It imports missing modules, dealer records, farmer stories, crop guides and artwork references. It combines the 95 source rows into 46 products and retains the 49 additional crop-specific descriptions and notes. Reseeding leaves archived and permanently removed items out of the live catalog.

The media seeder indexes the artwork in `frontend/public/leads` and existing uploads in `backend/public/uploads/content` by SHA-256. MySQL stores one copy per distinct image in `media` and keeps the original paths in the `site_contents` row with key `media_paths`. Allow at least 16 MB for MySQL's `max_allowed_packet` during import. Existing URLs still serve the local files. New editor uploads use `/api/media/{filename}` directly.

## 5. Run both servers

Use two terminals.

**Terminal 1 — Laravel API** (http://localhost:8000):

```powershell
cd backend
php artisan serve
```

**Terminal 2 — Nuxt** (http://localhost:3000):

```powershell
cd frontend
npm run dev
```

The website loads published content from `GET /api/content`. If the API is unreachable, Nuxt shows a temporary error to prevent previously archived content from reappearing.

## Admin Content Studio

The website content can be edited at **http://localhost:3000/admin**.

### Archive and permissions

Choose **Archive** beside a record, then **Publish**. Until publishing, the live item is unchanged. A never-published draft can be discarded. Open the [Archive](http://localhost:3000/admin/archive) to search by name or content type.

| Action | Admin | Superadmin |
| --- | --- | --- |
| Edit, publish, archive and restore | Yes | Yes |
| Read the [Inbox](http://localhost:3000/admin/inbox) | Yes | Yes |
| Create and download encrypted database backups | No | Yes |
| Permanently delete an archived record after typing `DELETE` | No | Yes |

Restoring an item publishes it immediately. Restore a parent page or block before restoring a child item. Menu and footer links appear separately. An archived product reserves its name and URL. A product's crop records follow it into the archive. A news article keeps its card and body together. Block restores include their shapes and styles. Unpublished text edits can be reversed with Undo.

### Database backups

A superadmin can open [Backups](http://localhost:3000/admin/backups) from the dashboard or Archive, choose **Create backup**, then **Download ZIP**. The server also offers `php artisan leads:backup` in `backend` for a local operator. Backups run on demand. The app keeps completed copies in `backend/storage/backups` outside the public website and Git.

Each ZIP contains a consistent MySQL dump named `leads.sql`. It includes published content, archive records, drafts, uploaded images, users, session data and inbox records. The server reads the encrypted file back and verifies its SHA-256 digest before listing it. Keep the ZIP private, download an off-device copy, and store the password separately. The source code and `.env` need their own secure copies.

- Set `LEADS_BACKUP_PASSWORD` in `backend/.env` to a random password of at least 20 characters. This workstation already has one. Keep previous passwords for older backups.
- Enable PHP ZIP with AES-256 support. Set `MYSQL_DUMP_PATH` if the dump utility is outside `C:\xampp\mysql\bin` on Windows or outside the system search path on other platforms.
- Use the Archive for single-item recovery. For a full restore, extract `leads.sql` privately with an AES-compatible ZIP tool. The dump can replace tables. Always import it into an empty, separate database first.

For example, on this workstation use the MySQL client to create a new database. Replace the sample path with the extracted file's location. Stop if the database name already exists.

```powershell
$mysql = 'C:\xampp\mysql\bin\mysql.exe'
& $mysql -h 127.0.0.1 -P 3307 -u root -e "CREATE DATABASE leads_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
if ($LASTEXITCODE) { throw 'Choose a new empty database for recovery.' }
& $mysql -h 127.0.0.1 -P 3307 -u root --max-allowed-packet=64M --default-character-set=utf8mb4 leads_restore -e "SOURCE C:/private/leads.sql"
if ($LASTEXITCODE) { throw 'Restore failed. Check the import error before continuing.' }
& $mysql -h 127.0.0.1 -P 3307 -u root leads_restore -e "SHOW TABLES; SELECT COUNT(*) FROM products; SELECT COUNT(*) FROM media"
```

Verify the contents using an isolated copy of the application. Review restored sessions and tokens before any switch to a recovered database. Preserve the current database and clean up extracted SQL files once verification is complete.

### Full website

All sections are enabled. The dashboard includes the following shortcuts plus homepage sections, banners, crop solutions, tips, footer, archive and inbox. **Open Site Studio** provides the page layout, theme, navigation and preview controls.

| Module | Edits |
| --- | --- |
| [Products](http://localhost:3000/admin/products) | Product names, crops, categories, labels and details. The first occurrence keeps the original URL. Other crops sharing that URL get a crop suffix. |
| [News](http://localhost:3000/admin/news) | Story cards, images and full articles. |
| [Dealers / Where to Buy](http://localhost:3000/admin/dealers) | Dealer names, locations and addresses. |
| [About LEADS](http://localhost:3000/admin/builder?view=about) | Page heading, company story and image. |
| [Real Farmers](http://localhost:3000/admin/builder?view=home&section=farmers) | Homepage introduction, button, story thumbnails, titles and video links. Open each story to edit it. |

The full site includes the catalog and its crop-specific details, hybrid rice varieties, crop guides, tips, news, About, Boss ng Bukid, contact, careers, standalone search, dealer finder, Real Farmers and custom pages. Contact and newsletter submissions are saved to the inbox. Sending newsletters or email notifications requires a separate delivery service.

#### Activate or restore the full site

The repository's [site-focus.json](site-focus.json) controls both applications. Keep this file one level above the Laravel and Nuxt directories. Set `enabled` to `true` for the five areas or `false` for the full site. Rebuild the frontend with `npm run build` and refresh Laravel configuration with `php artisan config:clear` or rebuild its configuration cache. Restart both applications together. For deployments replace the previous static output and purge any cached pages, API responses and removed assets. A development server is intended for local use only.

The restricted version inherits filtered published content until each module is saved. Site Studio, homepage, layout, banner, footer and products save to separate `focus:` records. Restoring the full site uses the original versions of these modules. The focused edits remain available when re-enabled. News and dealer updates are shared. Neither switch deletes database records or revokes existing direct URLs to separately uploaded files under `backend/public/uploads`. Review uploaded files separately when restricting access to previously published media.

Open [Site Studio](http://localhost:3000/admin/builder) and choose a page from the list. The guide opens on your first visit. Select **Guide** to open it again.

### Edit a page in Site Studio

1. With **Edit mode on**, select a heading, image, link, or button. A green outline marks your selection. Select **Edit** in the selection bar to see the fields for that item.
2. The toolkit stays open as you click or tap the page. Select another item to edit it in the same panel. Select **Block** or **All block tools** to work on the whole block. Use the panel's close button or press **Escape** to dismiss the tools.
3. Open **Theme** to change colors or choose a **Site font** for headings, text, buttons, and links. To override the font for one selection, open **Adjust** and choose a font. Select **Use site font** to restore inheritance. Fonts use local fallbacks when a visitor's device lacks the selected family.
4. Select **Preview** to follow links and test the page. Switch between desktop, tablet, and phone. Opening a panel scales the desktop preview to keep the same layout. Select **Edit** to resume editing.
5. Use **Undo** and **Redo** to review changes. Select **Publish** to make the draft visible to visitors.

#### Save and recover a draft

Site Studio saves a local recovery copy in the current tab and syncs one draft per account and site mode to MySQL. **Ctrl+S** or **Cmd+S** saves a copy immediately, including when you are typing in a field or working in the preview. Only **Publish** sends your changes to the website.

- **Reload** refreshes the preview and keeps your draft. After refreshing the browser or reopening Site Studio in the same tab, choose **Restore draft** to resume or **Discard draft** to keep the published version. You can undo a restore in one step.
- If Site Studio reports a newer published version, review the whole draft before publishing. Restoring opens the saved snapshot and does not merge changes from other editors.
- Keep the tab open until you publish. A new tab can recover the last successfully synced database copy. If you see **Not saved**, keep the editor open and retry saving. Edits made during a publish remain in the draft.

#### Find, place and reuse blocks

Open **Blocks** to see the current page in reading order. Search by block name, heading, caption or other block text. Search for `hidden` to find hidden blocks. Press **Escape** to clear the search. Drag a row or use its arrows to reorder the full list. Select a hidden row to edit it, then use **Show block** when it is ready.

Choose **Add block**. Use **Position** to insert at the start, after a specific block, or at the end of the page. Select a sample to insert it there. You can also drag a sample directly to a line on the page.

Use **Copy block** beside a text and image block, text link, button, carousel, message band or image banner. Switch pages if needed, then open **Blocks**, choose **Position** and select **Paste block**. Each copy has its own text, styles, slides and shapes. A hidden block stays hidden when copied. The copied item is available until you clear it, copy another block or leave the editor. Page headings, built-in homepage sections and page-specific tools such as the product catalog stay on their original pages.

For a new page, choose **Blocks** → **New page**, enter a title, check the address, and choose the first block below the title. Optionally check **Add this page to the menu**. Select **Create page**.

| Block | How to edit it |
| --- | --- |
| **Text link** or **Button** | Enter the label and choose the destination. Draft pages appear under **Your pages**, followed by site pages and directories such as crops and products. |
| **Text and image** | Enter the text, then set **Link text** and **Link destination** to append a link. The block can also have a separate button. Use **Choose image** or drop an image file on the image box. |
| **Carousel** | Select a thumbnail to edit its image, description, title, caption, and optional button. Use **Add slide**, the arrows, or **Remove slide** to change the sequence. In **Preview**, test the previous and next buttons and each slide's link. |

To redirect a homepage crop or tip card, select its image, choose **Edit image**, and set **Card link**. The original detail page keeps its address and stays available in search.

#### Adjust the layout

1. Select text, an image, or a button. To change the whole block, select **Block** above the page.
2. Drag the green arrows to move an item within its block. To reorder a block, release its handle at the green line.
3. To change the width or height, drag an edge. Drag a corner to change both. The block keeps enough space for its text.

To make changes without dragging, select **Adjust**. Choose a width. Select **Shorter**, **Auto**, or **Taller** for the height.

Use the arrow keys when a handle has focus. Press **Escape** to cancel a drag. **Undo** reverses one completed drag.

Select **Reset position** to move an item back. Select **Reset style** to remove all appearance changes from the selection.

#### Add a shape

1. Select a block on the page, open **Shapes**, and tap a shape to place it in the named block. You can also drag a shape directly onto a block.
2. Drag the shape to move it. The green lines show the center of the block. Drag a corner or an edge to resize it. Drag the round arrow to turn it.
3. Select **Style**. Choose a color, change the opacity, or add a short label. To put a photo inside the shape, select **Choose image** or **Upload image**.
4. Under **Position**, choose a block or select a point on the grid. Use the sliders to set the size and rotation. If shapes overlap, select **Bring to front** or **Send to back**.
5. Use **Duplicate** to make a copy. Use **Archive** to remove the selected shape on publication. To select a covered shape, open **Shapes** and choose it under **Shapes on this page**.

#### Make a shape transparent

1. Select the shape. Select **Style**.
2. Under **Fill**, select **No fill**. The button has a red diagonal line. This removes the color or image. It keeps the text and border.
3. Under **Border**, select a line thickness and a color. Select **None** to remove the border.

An empty shape has a dashed line in the editor. Visitors do not see this line. Use **Opacity** to fade the whole shape, including its text and border.

For a block or text, select **Adjust** and choose **No fill** under **Background**. For a frame, select **Advance options** and **Frames**. Select **No fill** under **Frame color**. For a photo, select **Fit image** first.

Shapes stay in their block as the screen size changes. A shape on the main banner appears on all its slides. Visitors can use the links below a shape.

#### Advance options

1. Select an item on the page. To work on the whole block, select **Block**.
2. Select **Edit** or **Adjust**, then **Advance options**.
3. Choose a tool and check the result on the page.

| Tool | What you can do |
| --- | --- |
| **Effects** | Select a color effect or a shadow. Move the sliders to adjust opacity, brightness, contrast, color intensity, and blur. |
| **Frames** | Select an image or text first. Select a frame or drag it to the preview. For an image, select **Fill frame** or **Fit image**. Select a focus point to change which part stays in view. For text, select a frame color. |
| **Motion** | Select an entrance animation or an effect for hover and focus. Set the speed. Select **Replay animation** to check it. Visitors who limit motion on their device see the selection without these animations. |
| **Code** | Select a CSS example or enter supported style declarations. Select **Apply code** to include the change in the draft. Select **Clear code** to remove it. |

Use **Back to tools** to return to the previous panel. **Reset advance options** removes all four tools’ settings from the selection. It keeps the size and position.

The Code tool accepts CSS declarations for the selection only. It checks property names and values before it applies them. Scripts, HTML, selectors, and links are excluded. The other tools work without code.

Check the page on a phone and a desktop before you publish. Use **Preview** to test interactions.

#### Change the menu

1. Select a menu link on the page, then **Edit link**.
2. Select **Add link**. Select the page. New pages appear first under **Your pages**.
3. To change the label, select the link name.
4. Drag the handle beside a link to move it. You can also select the handle to choose a position.
5. Select **Preview** to check the menu.

MySQL stores published modules in `site_contents`, unique products and crop notes in `products`, archived items in `content_archives`, and private recovery copies in `studio_drafts`. Contact messages and newsletter signups use `inquiries` and `subscriptions`. New image uploads are stored in `media` and served from `/api/media/{filename}`. Shipped artwork remains under `frontend/public/leads` with references in the database. Removing an image from a page leaves the upload intact.

## API routes

| Method | Path | Auth |
| --- | --- | --- |
| `GET` | `/api/health` | Public. Returns `{ "status": "ok" }`. |
| `POST` | `/api/login` | Session login for the admin app. |
| `POST` | `/api/logout` | `auth:sanctum`. Ends the admin session. |
| `GET` | `/api/user` | `auth:sanctum`. Returns the authenticated user. |
| `GET` | `/api/content` | Public. Returns published content overrides. |
| `GET` | `/api/admin/content` | `auth:sanctum` + admin. Lists modules with revision timestamps. |
| `PUT` | `/api/admin/content/{key}` | `auth:sanctum` + admin. Publishes one content module. |
| `PUT` | `/api/admin/content` | Admin. Publishes multiple modules atomically. Both publish endpoints require the current revision of existing modules. A stale revision returns 409. |
| `GET`, `POST` | `/api/admin/backups` | Superadmin. Lists or creates encrypted backups. |
| `GET` | `/api/admin/backups/{name}` | Superadmin. Downloads a completed ZIP file. |
| `GET` | `/api/admin/archives` | Admin. Lists archived items. |
| `POST` | `/api/admin/archives/{id}/restore` | Admin. Restores the archived record. |
| `DELETE` | `/api/admin/archives/{id}` | Superadmin. Requires `{"confirmation":"DELETE"}`. |
| `GET`, `PUT` | `/api/admin/draft` | Admin. Reads or saves the current editor's private recovery copy. |
| `POST` | `/api/inquiries`, `/api/subscriptions` | Public. Validated and rate limited. |
| `GET` | `/api/admin/inbox/{type}` | Admin. Paginated inquiries or subscriptions. |
| `POST` | `/api/admin/media` | `auth:sanctum` + admin. Uploads an admin image. |
| `GET` | `/sanctum/csrf-cookie` | Sets the CSRF cookie used by the Nuxt Sanctum client. |

CORS allows `http://localhost:3000` with credentials. `bootstrap/app.php` calls `statefulApi()` so first-party requests from that origin use session cookies.

## Useful checks

Run the Site Studio toolkit tests from the repository root. The command builds the active configuration and runs its Chromium suite using an in-memory API. The five-area suite tests navigation, blocked routes, catalog details, editor recovery and publishing. The full-site suite exercises the complete toolkit when `enabled` is false. Install Chromium once per Playwright version.

```powershell
cd frontend
npx playwright install chromium
npm run typecheck
npm run test:toolkit
# Full-site build only. Uses real Laravel, Sanctum and a disposable SQLite file.
npm run test:website
cd ..
```

```powershell
cd backend
php artisan test
php artisan migrate:status
php artisan route:list --path=api
```
