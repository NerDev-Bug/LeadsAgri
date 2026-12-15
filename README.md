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

The homepage requests `GET /api/health` and shows whether the API responded with `{ "status": "ok" }`.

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

The Content Studio is centered on one **Site Studio** module, plus focused catalog data modules:

| Module | Edits |
| --- | --- |
| Site Studio | Drag-and-drop homepage section order, every route's page copy, header navigation, footer links/socials, colors, page background images, section artwork, and homepage CTAs. |
| Products | Product names, categories, labels, descriptions, agronomic notes, and links. |
| Dealers | The national dealer directory with search, pagination, add/edit/remove. |

The page list includes the homepage, product pages, crop pages, articles, forms, and custom pages. Use **Theme** to change colors and fonts for all pages. Open the full editor for more settings.

**Live preview** shows the draft with the same layout and styles as the public site. Select a desktop, tablet, or phone to check the layout.

### Edit a page in Site Studio

The guide opens on your first visit. Select **Guide** to open it again.

To start a page, select **New page**. Enter a title. Check the web address below the title. Select the first section. To include the page in the menu, select **Add this page to the menu**. Select **Create page**.

1. Select the page at the top of the editor.
2. Select text or an image on the page. A green line shows your selection. The tools stay closed.
3. To change the content, select **Edit content**. To replace an image, select **Choose image**. You can also drop an image file on the image box.
4. To move a section, open **Sections**. Drag a section, such as **Main banner** or **Search**, to the new position. You can also use the arrows.
5. To add a section, select **Add section**. Drag a sample to the line on the page. To add it at the end, select the sample.
6. To change all pages, open **Theme**. Select colors or a font. You can also drag a sample onto the page.
7. Select **Preview** to test the links. Select **Edit** to make more changes.
8. Check the page at each screen size. Use **Undo** to cancel a change.
9. Select **Publish** to show the changes on the website.

Use **Sections** to edit a hidden section. Press **Escape** to close the tools.

#### Adjust the layout

1. Select text, an image, or a button. To change the whole section, select **Section** above the page.
2. To move the selection, drag the green arrows. An item stays in its section. For a section, release the handle at the green line.
3. To change the width or height, drag an edge. Drag a corner to change both. The section keeps enough space for its text.

To make changes without dragging, select **Adjust**. Choose a width. Select **Shorter**, **Auto**, or **Taller** for the height.

Use the arrow keys when a handle has focus. Press **Escape** to cancel a drag. **Undo** reverses one completed drag.

Select **Reset position** to move an item back. Select **Reset style** to remove all appearance changes from the selection.

#### Add a shape

1. Select **Shapes** in the page tools. Drag a shape to a section. On a phone, select a section under **Add to**. Tap a shape.
2. Drag the shape to move it. The green lines show the center of the section. Drag a corner or an edge to resize it. Drag the round arrow to turn it.
3. Select **Style**. Choose a color, change the opacity, or add a short label. To put a photo inside the shape, select **Choose image** or **Upload image**.
4. Under **Position**, choose a section or select a point on the grid. Use the sliders to set the size and rotation. If shapes overlap, select **Bring to front** or **Send to back**.
5. Use **Duplicate** to make a copy. Use **Delete** to remove the selected shape. To select a covered shape, open **Shapes**, choose its section, and select the shape from the list.

#### Make a shape transparent

1. Select the shape. Select **Style**.
2. Under **Fill**, select **No fill**. The button has a red diagonal line. This removes the color or image. It keeps the text and border.
3. Under **Border**, select a line thickness and a color. Select **None** to remove the border.

An empty shape has a dashed line in the editor. Visitors do not see this line. Use **Opacity** to fade the whole shape, including its text and border.

For a section or text, select **Adjust** and choose **No fill** under **Background**. For a frame, select **Advance options** and **Frames**. Select **No fill** under **Frame color**. For a photo, select **Fit image** first.

Shapes stay in their section as the screen size changes. A shape on the main banner appears on all its slides. Visitors can use the links below a shape.

#### Advance options

1. Select an item on the page. To work on the whole section, select **Section**.
2. Select **Edit content** or **Adjust**. Select **Advance options**.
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

1. Select the top bar on the page. Select **Edit content**.
2. Select **Add link**. Select the page. New pages appear first under **Your pages**.
3. To change the label, select the link name.
4. Drag the handle beside a link to move it. You can also select the handle to choose a position.
5. Select **Preview** to check the menu.

**Reload** refreshes the preview and keeps the draft. If you leave the editor or refresh the browser, you lose unpublished changes.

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

Run the Site Studio toolkit tests from the repository root. The tests build Nuxt and launch Chromium with a local API fixture. The publish test stores data in memory. Install Chromium once per Playwright version.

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
