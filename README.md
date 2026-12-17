# Leads Agri

Monorepo for the Leads Agri site: a Laravel API in `backend` and a Nuxt app in `frontend`.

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

## 1. Start MySQL in XAMPP

1. Open the **XAMPP Control Panel**.
2. Start **MySQL**.
3. Leave Apache stopped. Laravel uses `php artisan serve`, not Apache.

The API expects this database:

| Setting | Value |
| --- | --- |
| Host | `127.0.0.1` |
| Port | `3306` |
| Database | `app_db` |
| Username | `root` |
| Password | empty |

`app_db` is already created on this machine, and the default migrations have been applied. On a new machine, create it and migrate:

```powershell
& "C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS app_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
cd backend
php artisan migrate
```

If MySQL is stopped, `php artisan migrate` fails with a connection error. Start MySQL in the XAMPP Control Panel, then run `php artisan migrate` again.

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
DB_DATABASE=app_db
DB_USERNAME=root
DB_PASSWORD=

SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

`DB_PASSWORD` is intentionally blank for XAMPP’s default `root` account. If you set a MySQL password, put it here.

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

## 4. Run both servers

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

The website loads published content from `GET /api/content`. When the API is unavailable, Nuxt uses the content bundled with the current build.

## Admin Content Studio

The website content can be edited at **http://localhost:3000/admin**.

Create or refresh the local administrator account after migrating:

```powershell
cd backend
php artisan migrate
php artisan db:seed --class=AdminUserSeeder
```

The seeded credentials come from `backend/.env`:

```dotenv
ADMIN_NAME="LEADS Agri Admin"
ADMIN_EMAIL=admin@leadsagri.test
ADMIN_PASSWORD=LeadsAgri2026!
```

Change `ADMIN_PASSWORD` before using this outside local development. `database/seeders/DatabaseSeeder.php` also calls the admin seeder, so `php artisan db:seed` creates both the example user and the administrator.

### Temporary five-area site

The dashboard currently opens these five editors. **Open Site Studio** provides the page layout, theme, navigation and preview controls.

| Module | Edits |
| --- | --- |
| [Products](http://localhost:3000/admin/products) | Product names, crops, categories, labels and details. The first occurrence keeps the original URL. Other crops sharing that URL get a crop suffix. |
| [News](http://localhost:3000/admin/news) | Story cards, images and full articles. |
| [Dealers / Where to Buy](http://localhost:3000/admin/dealers) | Dealer names, locations and addresses. |
| [About LEADS](http://localhost:3000/admin/builder?view=about) | Page heading, company story and image. |
| [Real Farmers](http://localhost:3000/admin/builder?view=home&section=farmers) | Homepage introduction, button, story thumbnails, titles and video links. Open each story to edit it. |

The homepage combines an About banner, product search, Real Farmers, Where to Buy and News. The Real Farmers link opens `/#real-farmers`. The header and footer links can be renamed and reordered. Separate Hybrid Rice Seeds pages, crop guides, tips, campaigns, contact, careers, standalone search and custom pages are temporarily unavailable. Creating pages and editing the newsletter are disabled. Instructions below for those features apply to the full site.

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

Site Studio automatically saves unpublished edits for your account in the current browser tab. **Ctrl+S** or **Cmd+S** saves a copy immediately, including when you are typing in a field or working in the preview. Only **Publish** sends your changes to the website.

- **Reload** refreshes the preview and keeps your draft. After refreshing the browser or reopening Site Studio in the same tab, choose **Restore draft** to resume or **Discard draft** to keep the published version. You can undo a restore in one step.
- If Site Studio reports a newer published version, review the whole draft before publishing. Restoring opens the saved snapshot and does not merge changes from other editors.
- Keep the tab open until you publish. Closing the tab or clearing browser storage can remove the copy. If you see **Not saved**, keep the editor open and retry saving. Edits made during a publish remain in the draft.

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
5. Use **Duplicate** to make a copy. Use **Delete** to remove the selected shape. To select a covered shape, open **Shapes** and choose it under **Shapes on this page**.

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

Published content is stored in the `site_contents` table and exposed through `GET /api/content`. The Nuxt app loads those overrides at startup, resets to the bundled defaults per server request, and falls back to `frontend/app/data/site-content.json` when the API is unavailable. Admin image uploads are written to `backend/public/uploads/content`.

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
| `POST` | `/api/admin/media` | `auth:sanctum` + admin. Uploads an admin image. |
| `GET` | `/sanctum/csrf-cookie` | Sets the CSRF cookie used by the Nuxt Sanctum client. |

CORS allows `http://localhost:3000` with credentials. `bootstrap/app.php` calls `statefulApi()` so first-party requests from that origin use session cookies.

## Useful checks

Run the Site Studio toolkit tests from the repository root. The command builds the active configuration and runs its Chromium suite using an in-memory API. The five-area suite tests navigation, blocked routes, catalog details, editor recovery and publishing. The full-site suite exercises the complete toolkit when `enabled` is false. Install Chromium once per Playwright version.

```powershell
cd frontend
npx playwright install chromium
npm run test:toolkit
cd ..
```

```powershell
cd backend
php artisan migrate:status
php artisan route:list --path=api
```
