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

**This workstation** uses a project-local XAMPP MariaDB instance on `127.0.0.1:3307`. Run `php artisan serve` from `backend` to start it automatically. The standard XAMPP MySQL instance on port 3306 has its own data directory. Keep the two instances separate. The project database lives in `backend/storage/app/private/leads-db`. Never clear this directory with test or cache files.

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

Use `admin@leadsagri.com` for the administrator and `super.admin@leadsagri.com` for the superadmin. Both the email and role must match. The provisioning command reads a temporary password through a hidden prompt and preserves existing credentials on later runs. Each account must set a new password at first sign-in. Production requires a verification code sent to the account email. See [Production release](deploy/README.md) for deployment settings and checks.

After installing dependencies in both apps, run these commands from the repository root.

```powershell
cd backend
php artisan migrate
php artisan leads:admins
php artisan db:seed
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

## Content administration

[Sign in](http://localhost:3000/admin/login) to open the [dashboard](http://localhost:3000/admin). Products, News, Dealers, Inbox and Archive are the five module shortcuts. Choose a card to open a module. Inside a module, select **Modules** in the top bar to switch or press **Ctrl K** to search. The LEADS logo returns to the dashboard. Select your initials to see your profile or sign out. Publish edits before leaving a form.

### Real Farmers reels

In [News → Real Farmers reels](http://localhost:3000/admin/news/reels), choose **Add reel**, paste a public Facebook video or Instagram reel link and optionally enter a title. No Facebook Page token is needed for manual entries. Check the cover and its dimensions before choosing **Publish reels**. If Facebook or Instagram withholds the cover, upload a portrait image or choose one from the library. **Refresh thumbnail** retries the lookup. For an existing reel, **Keep current image** preserves its cover.

Manual entries are stored separately from the original five stories and the synced Page feed. The carousel shows synced reels first, then newest manual entries, then the original stories. **Discard draft** drops an unpublished entry. **Remove reel** takes effect when published and leaves the source post in place.

### Automatic Facebook uploads

Use the [Meta Page reels guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing/) to obtain access for the LEADS Agri Page. In the backend's private environment set `FACEBOOK_PAGE_ID` to the numeric Page ID and `FACEBOOK_PAGE_ACCESS_TOKEN` to its Page access token. Keep the token out of Nuxt, Git, chat and logs. Refresh cached Laravel configuration after a change.

Run `php artisan leads:sync-reels` in `backend` for the first import. In production, run `php artisan schedule:run` every minute via the host scheduler. For local use, keep `php artisan schedule:work` running. The sync runs every 15 minutes when both settings are present. It reads published Page reels, with up to 12 new cover lookups per run. Failed lookups are retried after one hour. A missing token or failed Page request leaves the last saved feed available. Newly uploaded reels appear once Facebook lists them and the cover is available.

The carousel shows five stories at a time. Use its arrows to see more. The five handpicked stories stay editable under News. Matching canonical Facebook IDs reuse handpicked content. To remove a handpicked story from the carousel, replace the link under News as well. Facebook hosts playback.

## Site builder under construction

Open the protected [site editor](http://localhost:3000/admin-builder) directly. It has separate navigation and a [site archive](http://localhost:3000/admin-builder/archive) that includes page and layout records. The editor keeps private drafts. Select the LEADS logo to return to content administration.

Use **Layers** to search pages and sections, **Assets** to add layouts or components, and **History** to review changes. Press **Ctrl K** or **⌘ K** to search for a page, tool or module. Use the screen controls to check the current page at desktop, laptop, tablet and mobile widths.

### Follow and change links on the canvas

The [site editor](http://localhost:3000/admin-builder) shows the editable page on the left and its linked screens alongside it. Pick a section in **Layers**, click an element on the page, or choose the section above the canvas. Click a linked screen or its row under **Design → Page flow** to edit that destination. Use the arrows to see more screens and the back arrow to return to the previous section. **Zoom to page** enlarges the editable page and **Fit to canvas** shows the full row.

- Select **+ Link** to add a movable button to the current section. Enter a label and choose a page, record or section, or paste an HTTPS address. You can also drag **+ Link** to a page or section in **Layers**. In the header and footer this adds a shared navigation item. Selecting an unlinked shape lets you link the shape itself.
- To change a destination, select the link icon beside its screen name or in **Page flow**. You can also drag its connection point onto a page, a section or another screen. When several links share one screen, use the individual rows in the inspector.
- External links stay in the inspector. Built-in actions such as search submissions have no editable destination. Changing a catalog card link preserves the original record URL. Changes to a shared template apply wherever that template is used.
- To edit shared navigation or social links, select **Header** or **Footer** in **Layers**, then open **Content**. **Quick find** lists other pages and available modules.
- In **Assets**, choose a size under **New screen** and insert a layer. The canvas adds a screen at that section. Use the device icon under any destination to change its width. Desktop, laptop, tablet and mobile use 1440, 1280, 834 and 390 pixels.
- A dashed border marks a screen with no link from the current section. Click **+** under it to choose where the link starts. Use **×** to dismiss that screen without deleting the layer. The screen list and device choices last for the editing session. Pages, layers and links are saved with the draft.
- When creating a page, choose its screen size. Check **Link from** to add a link from the selected section, or **Add to main menu** to make it available throughout the site.
- Use **Undo** to reverse a change and **Play site** to try the links. **Publish** makes your draft visible to visitors.

### Pages, navigation and media

The full site includes three workspace modules. The [task tree and design references](SITE-EDITOR-TASKS.md) explain the scope and verification.

| Workspace | Workflow |
| --- | --- |
| [Page settings](http://localhost:3000/admin-builder/pages) | Filter by page name, address or type. **Design** opens the canvas. **Fields** opens the form. **New page** starts a draft. Detail templates apply to all records of their type. Open the relevant catalog module for individual products or articles. |
| [Navigation](http://localhost:3000/admin-builder/navigation) | Add, rename and reorder menu and footer links. **Page links** searches saved page, card, shape and block destinations. Review any address flagged for checking. **Publish navigation** saves changed modules together. |
| [Media library](http://localhost:3000/admin-builder/media) | Search by name or filter by source. Upload or drop multiple JPG, PNG or WebP files up to 5 MB each. Reuse them with **Choose image** in any image field. Uploads become accessible by URL immediately. Publishing a page is a separate step. |

In a destination list, choose **Search or enter a URL…**. Search for a page, section or directory item, or paste a complete HTTPS address. Press Enter to choose the first result. New draft pages and their sections appear in Site Studio before publication. Use **Play site** to test links. Navigation flags internal destinations missing from the directory and does not request external URLs.

The media inventory reads file metadata without the image bodies. Display names for new full-site uploads are kept in the private `media_names` record. Identical files share a URL and keep the first recorded name. Older files may appear under a short identifier. No schema migration is required. Use a writable PHP upload temporary directory to keep startup notices out of API responses.

### Find a module and edit records

- Choose a card on the dashboard or use **Modules** in the top bar. Press **Ctrl+K** or **Cmd+K** anywhere in the workspace to open **Quick find**. Type a name, use the arrow keys and press Enter. Escape closes the search.
- Use **Choose a story** in News to work on one article at a time. Use the arrows to change its position, then publish. **Real Farmers reels** opens the video editor.
- Use **Jump to** in Banners, Crop solutions and Tips to focus a record. The picker follows changes to the order and titles.
- Navigation and content forms keep up to 30 edits in memory. Use the Undo and Redo buttons beside Publish. Outside a text field, use **Ctrl/Cmd+Z** and **Ctrl/Cmd+Shift+Z**. Inside fields, normal text editing shortcuts apply.
- Publishing a module clears its undo history. Leaving with unpublished changes prompts you to stay or discard them. Only Site Studio has automatic draft recovery. Publish module changes before switching if you want to keep them.

### Activity log

Scroll below the five cards on the [dashboard](http://localhost:3000/admin) to see the latest five events in Philippine time. The first page updates automatically. Older pages stay in place while you read them. Each event shows the current account role, **Admin** or **SuperAdmin**, when the account is known. Admins see their own history. SuperAdmins can switch between **All admins** and **My activity**.

### Live updates

The visible admin tab receives change signals from the Nuxt server without a connection-status badge in the header. Laravel supplies the data after checking the session and permissions. If streaming is unavailable, it checks for changes every three seconds in the background. The app reconnects after a network interruption and checks again when you return to a tab. A toast appears if updates pause or come back online.

Admin notifications appear one at a time at the top center of the screen. Green indicates a successful submission, red a removal, a discarded draft or an error, yellow work in progress, and blue a new inquiry or subscriber. Arrival notifications contain no contact details. Hover over a notification or focus its controls to pause dismissal.

Products, News, Real Farmers reels and Dealers accept incoming published revisions while the form is clean. An unpublished draft stays in place when another administrator publishes. Copy any edits you need before choosing **Load latest version** and confirming the discard. Inbox notes have the same protection. Restored and removed items update the Archive automatically.

Run `php artisan migrate` in `backend` when updating another installation. The history starts with logging enabled. Sign-in attempts, sign-out, publishing, archive changes, draft saves, uploads, backups and Inbox updates are recorded by Laravel. Changes to individual fields, undo, redo and navigation are reported by the browser and can be missed if the browser closes or loses connectivity. These events describe actions without recording keystrokes, passwords, message bodies or internal notes.

### Handling inquiries and subscriptions

The Inbox starts with no message selected. Incoming messages update the list and counters without changing the selection. Due follow-ups come first, then unread inquiries, work in progress and resolved items. Selecting an unread inquiry highlights it and starts work. An unassigned inquiry goes to the current administrator and gets a follow-up for tomorrow in Philippine time unless a date was already selected.

Status-only changes save immediately. If a note, date or assignment is being edited, choose **Save changes** to apply everything together. **Resolved** clears the follow-up. **Unread** returns the inquiry to the unassigned queue. Concurrent edits require reloading the latest version. Contact links open the email or phone app. They do not confirm delivery or close an inquiry.

**Reply by email** opens the configured mail app. Review and send your reply there. **Subscriptions** tracks newsletter signups separately. Search by email and use **Unsubscribe** to record an opt-out after confirmation. This retains the original signup date and removes the address from the active list. Repeated footer submissions do not clear an opt-out. No email or newsletter is sent by these actions.

### Archive and permissions

Choose **Archive** beside a record, then **Publish**. Until publishing, the live item is unchanged. A never-published draft can be discarded. Open the [Archive](http://localhost:3000/admin/archive) to search by name or content type.

| Action | Admin | Superadmin |
| --- | --- | --- |
| Edit, publish, archive and restore | Yes | Yes |
| Read the [Inbox](http://localhost:3000/admin/inbox) | Yes | Yes |
| Update inquiries and record subscriber opt-outs | Yes | Yes |
| Review other administrators' activity | No | Yes |
| Create and download encrypted database backups | No | Yes |
| Permanently delete an archived record after typing `DELETE` | No | Yes |

Restoring an item publishes it immediately. Restore a parent page or block before restoring a child item. Menu and footer links appear separately. An archived product reserves its name and URL. A product's crop records follow it into the archive. A news article keeps its card and body together. Block restores include their shapes and styles. Unpublished text edits can be reversed with Undo.

### Database backups

A superadmin can open [Backups](http://localhost:3000/admin/backups) directly, choose **Create backup**, then **Download ZIP**. The server also offers `php artisan leads:backup` in `backend` for a local operator. Backups run on demand. The app keeps completed copies in `backend/storage/backups` outside the public website and Git.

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

All sections are enabled. The dashboard shows five module cards and the published product, article and dealer counts. Edit homepage sections, navigation and footer links in the editor’s **Layers** and **Content** panels. Use **Quick find** to open another page or another module.

| Module | Edits |
| --- | --- |
| [Products](http://localhost:3000/admin/products) | Product names, crops, categories, labels and details. The first occurrence keeps the original URL. Other crops sharing that URL get a crop suffix. |
| [News](http://localhost:3000/admin/news) | Story cards, images, events, full articles and [Real Farmers reels](http://localhost:3000/admin/news/reels). |
| [Dealers / Where to Buy](http://localhost:3000/admin/dealers) | Dealer names, locations, branch pins, addresses, phone numbers and dealer types. |
| [Inbox](http://localhost:3000/admin/inbox) | Contact inquiries and subscriptions. |
| [Archive](http://localhost:3000/admin/archive) | Restore products, news articles and dealers. |

The full site includes the catalog and its crop-specific details, hybrid rice varieties, crop guides, tips, news, About, Boss ng Bukid, contact, careers, standalone search, dealer finder, Real Farmers and custom pages. Contact and newsletter submissions are saved to the inbox. Sending newsletters or email notifications requires a separate delivery service.

### Dealer map

In **Dealers**, filter **Map location** by **Branch pin**, **Area only** or **List only**. Select **Edit** and paste a confirmed latitude, longitude pair, or zoom in and click the branch on the map. Drag the marker to refine its position. Choose **Update dealer**, then **Publish dealers**. **Clear pin** removes the coordinates on publication. The API stores both numbers in the dealer record and checks the Philippine map extent.

[Where to Buy](http://localhost:3000/where-to-buy) uses a saved pin first. Without one, the map shows a labelled area for a matching municipality or city and province. An explicit barangay in the address can narrow that area when it matches the bundled points. Entries without a match stay in the list. Google Maps searches use the listed address for these entries. Select a group to zoom in or use the popup arrows to browse dealers sharing a location.

The area lookup in `frontend/app/data/dealer-areas.json` uses Philippine Statistics Authority PSGC names and [ph-psgc 2026-Q2](https://github.com/Tenasia/ph-psgc/tree/2026-Q2) points. See the [sources and license](frontend/public/dealer-map-sources.txt). The directory matches area names locally. Only confirmed branch coordinates belong in the dealer's `lat` and `lng` fields.

#### Activate or restore the full site

The repository's [site-focus.json](site-focus.json) controls both applications. Keep this file one level above the Laravel and Nuxt directories. Set `enabled` to `true` for the five areas or `false` for the full site. Rebuild the frontend with `npm run build` and refresh Laravel configuration with `php artisan config:clear` or rebuild its configuration cache. Restart both applications together. For deployments replace the previous static output and purge any cached pages, API responses and removed assets. A development server is intended for local use only.

The restricted version inherits filtered published content until each module is saved. Site Studio, homepage, layout, banner, footer and products save to separate `focus:` records. Restoring the full site uses the original versions of these modules. The focused edits remain available when re-enabled. News and dealer updates are shared. Neither switch deletes database records or revokes existing direct URLs to separately uploaded files under `backend/public/uploads`. Review uploaded files separately when restricting access to previously published media.

### Design with layers and layouts

Open the [site editor](http://localhost:3000/admin-builder) directly. The editor renders the website at its actual layout widths. Use the buttons above the canvas to switch frames. On narrow screens the layer and slider icons open the navigator and properties.

| Area | How to use it |
| --- | --- |
| Layers | Choose a page, filter the document, or expand a row to select visible text, links, images and shapes. Drag a section to reorder it. The arrows in Properties also move it. Use the eye to hide a block where available. |
| Assets | Click a block or layout to insert it after the selected section, or choose the start or end of the page. On desktop, drag a block or layout onto the green line in a frame. A layout inserts multiple blocks in a single undo step. |
| Canvas | Click an element to inspect it. Double-click to open its content. Drag the move grip or use its arrow keys. Use the eight handles to resize. |
| Insert layers (F) | Pick a layer or layout, placement and preview screen. Choose a size or drag in **Custom** to set the width and height. A sized text layer can start empty. |
| Add text (T) | Choose **Paragraph** or **Heading**, enter the copy and confirm. |
| Add image (I) | Search the media library or upload a JPG, PNG or WebP up to 5 MB. Review the alternative text. Uploading saves the file to the library even if you cancel insertion. |
| Add button (B) | Choose a preset and edit the label and destination before inserting. Selecting a saved button component inserts a linked instance immediately. |
| Camera | Choose the hand and drag to pan. Switch back with the arrow tool. Use the zoom controls, click the percentage for actual size, or select **Fit to canvas**. Camera settings stay local. |
| Design | Adjust dimensions, position, margins, spacing, font, line height, background and corners. **Effects and motion** includes frames and a validated subset of CSS. **Copy style** and **Paste style** transfer appearance between compatible selections. |
| Content | Change text, images, destinations or page settings. Choose **Header** and **Footer** under Layers to edit shared content. Individual products, articles and dealers have dedicated forms. |
| Theme | Apply a color set, edit individual colors and set site typography. |
| History | Jump to a saved step in the current session. Up to 100 changes are retained. Editing an earlier step replaces the redo branch. |
| Play site | Follow links and switch screen sizes while staying on the same page. **Exit preview** keeps the last record, search or section you visited. Contact and newsletter forms show a reminder instead of sending data. |

#### Responsive editing

| Screen | Canvas width | Visitor viewport | Style behavior |
| --- | ---: | --- | --- |
| Desktop | 1440 px | 1366 px or wider | Supplies the shared styles |
| Laptop | 1280 px | 1024 px to below 1366 px | Overrides the shared styles for laptops |
| Tablet | 834 px | 768 px to below 1024 px | Overrides the shared styles for tablets |
| Mobile | 390 px | Below 768 px | Overrides the shared styles for phones |

Select a layer and open **Design**. Desktop supplies shared defaults. **Reset style** clears changes for the selected screen. Resetting desktop preserves the other screens’ overrides. Effects, margins and offsets each inherit as a group.

**Preview** opens all four artboards side by side. Click an element in any artboard to select it there. The same content is visible in all frames. Text, images, links, theme, block order, card layout and shapes are shared. The visitor's screen width determines which styles apply.

### Edit a page in Site Studio

1. Select **New page** in the workspace or the plus beside Pages. Choose a title, address and first block. Optionally include the page in the main menu.
2. Add blocks under **Assets**. The **Auto layout** block offers up to four columns, gaps, padding and reorderable cards. Cards wrap when the available space narrows.
3. Select **Content** to add a heading, image and destination. Use **Search or enter a URL…** to find a page or section, or paste an HTTPS address. **Play site** follows the link.
4. To add a shape, select the section first, then choose the shape under **Assets**. Use Design for its dimensions, rotation, fill and outline. Open Content for text, image, link and accessible name.
5. **Publish** writes all changed website records in the draft. Module forms publish separately. Archiving a custom page removes its menu and footer links. Check links inside other blocks after removing a destination.

#### Reuse content with components

Select a reusable block, choose **Create component** and give it a name. Open another page in the same document. Choose the component under **Assets** to insert an instance. **Edit main component** takes you to the shared content. Each instance starts with a copy of the original styles and shapes. You can customize that appearance locally. **Detach instance** keeps the current content and makes future edits independent. Removing the main component also leaves independent copies. **Copy** and **Paste block** create independent copies directly.

#### Save and recover a draft

The editor stores a recovery copy in this tab and syncs a draft per account and site mode to Laravel. **Ctrl+S** or **Cmd+S** saves immediately. Use **Ctrl/Cmd+Z** for undo and **Ctrl/Cmd+Shift+Z** for redo outside text fields. Choose **Restore draft** when reopening to continue. **Discard draft** clears the copy. A restored draft can be undone in one step.

Review a recovered draft if the site has changed since the last save. Publishing checks record revisions. A conflict leaves the draft available for review. The editor does not merge simultaneous edits. Edits made during a publish stay in the draft.

#### Change the menu

Select **Header** in Layers and open **Content**. Choose **Add link**, select a destination and enter a label. Drag the handle to change the order or select a position. To review destinations across the site, open the separate **Navigation** module.

MySQL stores published modules in `site_contents`, unique products and crop notes in `products`, archived items in `content_archives`, and private recovery copies in `studio_drafts`. Contact messages and newsletter signups use `inquiries` and `subscriptions`. New image uploads are stored in `media` and served from `/api/media/{filename}`. Shipped artwork remains under `frontend/public/leads` with references in the database. Removing an image from a page leaves the upload intact.

## API routes

| Method | Path | Auth |
| --- | --- | --- |
| `GET` | `/api/health` | Public. Returns `{ "status": "ok" }`. |
| `POST` | `/api/login` | Session login or a restricted first sign-in challenge. |
| `POST` | `/api/activate` | Complete first sign-in with a new password and the required verification code. |
| `POST` | `/api/logout` | `auth:sanctum`. Ends the admin session. |
| `GET` | `/api/user` | `auth:sanctum`. Returns the authenticated user. |
| `GET` | `/api/content` | Public. Returns published content overrides. |
| `POST` | `/api/admin/reel-thumbnail` | Admin. Fetches a public reel cover and returns the local URL and dimensions. |
| `PATCH` | `/api/admin/content/reels` | Admin. Publishes original story fields and/or the manual reel list atomically, checking the revision for each changed set. |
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
| `GET` | `/api/admin/activity` | Admin. Five events per page. Team scope requires superadmin. |
| `GET` | `/admin/live-events` | Nuxt. Authenticated stream of change signals. |
| `GET` | `/api/admin/live`, `/api/admin/live/content` | Admin. Revisions, unread count and requested published content. |
| `POST` | `/api/admin/activity` | Admin. Allowed browser interactions only. |
| `GET` | `/api/admin/inbox/{type}`, `/api/admin/inbox/summary` | Admin. Filtered inquiries, subscriptions and counts. |
| `PATCH` | `/api/admin/inbox/inquiries/{id}` | Admin. Versioned status, assignment, note and follow-up date. |
| `POST` | `/api/admin/inbox/subscriptions/{id}/unsubscribe` | Admin. Confirmed subscriber opt-out. |
| `GET` | `/api/admin/media` | Full-site admins. Lists names, image URLs, MIME types and upload status. |
| `POST` | `/api/admin/media` | `auth:sanctum` + admin. Uploads an admin image. |
| `GET` | `/sanctum/csrf-cookie` | Sets the CSRF cookie used by the Nuxt Sanctum client. |

CORS allows `http://localhost:3000` with credentials. `bootstrap/app.php` calls `statefulApi()` so first-party requests from that origin use session cookies.

## Useful checks

Run the Site Studio toolkit tests from the repository root. The command builds the active configuration and runs its Chromium suite using an in-memory API. The five-area suite tests navigation, blocked routes, catalog details, editor recovery and publishing. The full-site suite runs the workbench, workspace and responsive publishing tests when `enabled` is false. The earlier `studio-toolkit.test.mjs` targets the retired popup editor and is retained for reference outside the current suite. Install Chromium once per Playwright version.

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
