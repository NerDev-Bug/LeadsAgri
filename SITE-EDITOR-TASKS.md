# Admin workspace task tree

## Content administration and Real Farmers

- [x] Replace the admin sidebar with five dashboard cards.
  - [x] Use the same cards in the Modules dialog on record screens. Keep the profile, website link and Quick find in the header.
  - [x] Check the navigation and card layout in Chromium at 320, 390, 768 and 1366 pixels. Run the production build and Vue typecheck.
- [x] Trace sign-in, module links, archive permissions and homepage data.
  - [x] Confirm the five existing stories use Facebook `/share/r/` links.
- [x] Separate the content dashboard from the site builder.
  - [x] Open `/admin` after sign-in. Keep Products, News, Dealers, Inbox and Archive in the menu, search and dashboard.
  - [x] Move the protected editor and its tools to `/admin-builder`. Preserve existing drafts, role checks and published content.
- [x] Put Real Farmers reels under News.
  - [x] Add and remove manual entries without Page credentials. Keep original stories and the synced feed separate.
  - [x] Verify manual cover upload, publication, homepage display and removal using an isolated database.
  - [x] Edit video links and titles, preview the cover and publish only the reel fields.
  - [x] Retrieve the best available public cover, store it locally and show its actual resolution.
  - [x] Handle missing covers, manual images, rapid edits and stale revisions.
- [x] Connect public news cards, dealer records and contact inquiries to the admin data.
  - [x] Start unread inquiries on explicit interaction, schedule follow-ups and protect concurrent edits.
  - [x] Require the configured admin email and role, first-use password replacement and production email verification.
  - [x] Add a production configuration check and release guide.
  - [ ] Verify the real HTTPS domain, production database, SMTP delivery and both administrator activations on the deployment host.
- [x] Anchor the profile menu below the avatar. Keep account details and sign-out together.
- [x] Simplify all five module screens. Keep one Add action per record type and one selected story in News. Show mobile dealer actions without horizontal scrolling.
- [x] Show five activity entries at a time below the dashboard modules.
  - [x] Record server actions separately from browser edits. Restrict team history to superadmins.
  - [x] Provide activity filters, refresh and navigation to older entries.
- [x] Add Inbox handling for customers and subscribers.
  - [x] Place the selected inquiry beside the list on desktop and open its details separately on mobile.
  - [x] Show the unread count, search inquiries, assign follow-ups and save staff-only notes.
  - [x] Provide reply and call links. Track original signup dates and confirmed newsletter opt-outs.
- [x] Correct the dealer map and retain the original green house icon.
  - [x] Remove generated offsets, match places by province and municipality, and label area markers. The initial directory has 857 area matches including 114 barangay matches. The remaining 11 entries stay in the list.
  - [x] Use branch IDs and group overlapping locations. Support mouse wheel zoom in Map View or after clicking the compact map. Release page scrolling on Escape or pointer exit.
  - [x] Add branch pin editing, coordinate validation and location filters in Dealers. See the [dealer map guide](README.md#dealer-map).
  - [ ] Supply confirmed branch coordinates as they become available. The original 868 records did not include them.
- [x] Bundle the five Facebook covers returned for the supplied share links. Each JPEG measured 1076 × 1920.
- [x] Add a Laravel job for [Facebook Page reels](https://developers.facebook.com/docs/video-api/guides/reels-publishing/), newest first, with local covers and a separate feed.
  - [x] Verify the 15-minute Laravel schedule and its credential check. Exercise pagination, a new upload, duplicate IDs, media reuse and a Page API error with simulated responses.
  - [ ] Activate with the LEADS Agri Page ID, Page access token and Laravel scheduler on the host. Verify a real new upload. See [setup](README.md#automatic-facebook-uploads).
- [ ] Verify the changes.
  - [x] Test the Laravel API with isolated data and controlled provider responses.
  - [x] Check the production build, types and published carousel on desktop and mobile.
  - [ ] Complete the separate builder regression suite after the previous local server interruption.
  - [x] Record live provider results separately from automated checks and update the operator guide.

The production build, typecheck, seven Laravel reel tests (51 assertions) and a Chromium carousel test at 1366 and 390 pixels passed after the sync change. The running local homepage loaded all five 1076 × 1920 images. Its API returned five handpicked references and no imported Page reels. The active Laravel configuration lacked both Facebook settings, so the scheduler skipped the import by design. A simulated feed verified carousel updates. Live Page access remains unverified.

## Previous build · Site editor

Sign-in opens the site editor at `/admin/builder`. Select the upper-left LEADS Agri logo to visit the dashboard at `/admin`. The [operator guide](README.md#design-with-layers-and-layouts) covers selection, components, publishing and recovery. The entries below this build describe earlier versions.

- [x] Start the admin session in the site editor
  - [x] Redesign [sign-in](frontend/app/pages/admin/login.vue) with the editor's dotted canvas, a responsive farm photograph, visible input labels and a password visibility control.
  - [x] Open [My profile](frontend/app/components/AdminProfile.vue) from the account avatar or the Modules menu. Show the signed-in name, email address and role. Confirm unpublished changes before ending the session.
  - [x] Replace the editor’s Modules button with a logo link to a dashboard with a single text heading, content counts and role-based management tools. Keep the previous page library out of the dashboard.
  - [x] Share the [Modules menu](frontend/app/components/AdminModuleMenu.vue) between the dashboard and record screens. Keep navigation, website access and sign-out available on phones.
  - [x] Limit the sidebar’s Content group to Products, News and Dealers. Keep colors and typography in the editor’s Theme tab. Limit Quick find to other pages and visible modules. Keep direct form links available.
  - [x] Use one page model in the editor and page settings. Resolve template addresses from available records and allow direct links to component layers.
  - [x] Resolve draft recovery before opening the new page form. Confirm sign-out with unpublished edits and wait for queued draft saves.
  - [x] Keep the existing Sanctum roles, CMS field definitions, record forms, archive, media and backup services available.
- [x] Separate the document, canvas and editor controls
  - [x] Project the CMS into a document with addressable pages, sections and shapes in [document.ts](frontend/app/workbench/document.ts). The navigator reads individual visible elements from each rendered frame.
  - [x] Keep selection, tools and clipboard state in [editor.ts](frontend/app/workbench/editor.ts). Store reversible property changes in [session.ts](frontend/app/workbench/session.ts). Keep the existing private draft format.
  - [x] Render independently scrollable, editable desktop, laptop, tablet and mobile frames with one shared draft. Add pan, zoom, fit and resize grips.
  - [x] Separate the navigator, asset list, history, inspector and content fields from the routing component.
- [x] Integrate [page flow](frontend/app/workbench/flow.ts) into the site editor
  - [x] Map the active section to live destination previews on the same canvas. Keep Layers, the inspector, editing tools and responsive devices available.
  - [x] Draw [arrows](frontend/app/workbench/FlowWires.vue) from the source element to the destination heading or section. Remeasure on scroll, resize and zoom.
  - [x] Show inserted pages and layers as screens. Choose a device during insertion or under a destination. Connect an unlinked screen from a selected source section.
  - [x] Use **Preview** for all four devices and **Play site** to follow the links interactively.
  - [x] Add and redirect [links](frontend/app/workbench/connections.ts) with the picker or by dragging to a page, section or screen. Show external links in the inspector.
  - [x] Keep the original product and article URLs available when changing a catalog link. Include link edits in undo, redo, draft recovery and publishing.
- [x] Simplify editing and keep previews in sync
  - [x] Remove the unused editor components, drag helpers and styles. Keep one Content tab and one action to open each destination in Page flow.
  - [x] Read layers and links together in [rendered.ts](frontend/app/workbench/rendered.ts). Share the same draft across artboards and replay edits made during the first render.
  - [x] Keep the source frame steady when zooming. Use the [page and record index](frontend/app/workbench/preview.ts) when switching preview devices and returning to the editor.
  - [x] Keep contact and newsletter submissions disabled throughout preview navigation.
- [x] Connect creation, reuse and publishing
  - [x] Create pages, compose blocks, insert layouts, edit shapes, link destinations and style individual screens.
  - [x] Share block content through [components and instances](frontend/app/workbench/components.ts). Keep local styling independent. Support detachment, copying and history.
  - [x] Preserve revision checks and hydrate each preview from its original public revision while a publish is in progress.
- [x] Verify the replacement
  - [x] Update the Vite CSS sourcemap configuration and omit unused workbook tabs from runtime bundles. Keep the source workbook intact for seeding.
  - [x] Run Vue type checking, full and restricted production builds, Chromium tests and Laravel tests.
  - [x] Exercise the module menu and editor on narrow and wide screens. Verify draft recovery, conflicts, component reuse and published visitor pages.

The design draws on Figma's [engineering description of document objects and properties](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/), [frames](https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma-Design) and [auto layout](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma). The implementation uses Vue, browser frames and Laravel record revisions. It has no Figma account dependency, native file importer or real-time multiplayer service.

### Previous verification

| Check | Result |
| --- | --- |
| Nuxt | Type checking, checks for unused variables and parameters, and both production builds passed. |
| Browser | 40 full-site tests and 9 restricted-site tests passed. The 65 tests in `studio-toolkit.test.mjs` describe the previous editor. They are kept as reference and excluded from these counts. |
| Preview | Verified that edits made during loading reach the new frame. Tested switching from desktop to mobile on Corn, returning to a search after changing its query, and preventing newsletter and inquiry requests after navigation. |
| Laravel | 13 PHP tests passed with 141 assertions. All 12 browser tests passed using a disposable SQLite database, including sign-in, sign-out, draft recovery, shared components and publishing a redirected catalog card while preserving its original URL. |
| Page flow | Checked all 16 pages and templates with a read-only copy of the local public content. Tested the linked screens from 320 to 1440 pixels, following a crop to its products, navigating back, reconnecting a draft button, changing a menu link and undoing edits. |
| Layout | Checked the workspace, editor, pages, navigation, media, banners and products for overflow at nine widths from 320 through 1440 pixels. |
| Sign-in and profile | Checked sign-in at seven viewport sizes including 320 × 568. Tested password visibility, retry after an invalid sign-in, profile keyboard focus and cancelling sign-out with edits in progress. |
| Published content | Loaded all 16 editor frames in an isolated browser fixture using a read-only copy of the local public API response. |

## Earlier builds

### Admin renovation · December 20, 2026

- [x] Audit the current Nuxt admin, public renderer, Laravel API, draft history and restricted-site filters.
  - [x] Map [Figma frames](https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma-Design) to stable device widths and [layer properties](https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar) to the selection inspector.
  - [x] Adapt [responsive breakpoints](https://help.figma.com/hc/en-us/articles/33257143505175-Tips-for-creating-a-responsive-webpage-in-Figma-Sites) and [auto layout](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma) to the site's Vue blocks and CSS.
- [x] Renovate the admin workspace
  - [x] Refresh sign-in, navigation, dashboard and shared module styling with LEADS greens, gold and site photography.
  - [x] Build a page directory and a shared media library. Make existing uploads reusable in image fields.
  - [x] Add Navigation for the main menu, footer and links in page content. Flag unknown internal destinations.
- [x] Build responsive design tools
  - [x] Add laptop, desktop, tablet and mobile frames, selection-specific overrides and a side-by-side draft preview.
  - [x] Render the same breakpoints for visitors, including positioning, effects and block copies.
  - [x] Add auto layout with linked, reorderable content, spacing and wrapping controls.
  - [x] Connect [links to sections, pages and external sites](https://help.figma.com/hc/en-us/articles/31242823085207-Add-links-to-a-site). Make destinations searchable.
- [x] Verify
  - [x] Check types, production build, Laravel API and Chromium editor flows against isolated data.
  - [x] Review layout, keyboard and touch controls across viewport sizes and document release evidence.

### Verification on December 20, 2026

| Area | Result |
| --- | --- |
| Nuxt | Vue type checking and full and restricted production builds passed. Nuxt reported a CSS sourcemap deprecation and large client chunks. |
| Chromium | 78 full-site tests and 8 restricted-site tests passed. New coverage includes screen boundaries, style resets, linked shapes, card wrapping and a menu link to a new page section. |
| Laravel | 13 PHP tests passed with 141 assertions. All 7 browser tests passed against a disposable SQLite database, including uploading and reusing an image, publishing a laptop override and restoring a card. |
| Layout | Checked Dashboard, Pages, Navigation, Media library, Banners, Products and Site Studio at 320, 390, 480, 768, 820, 1024, 1145, 1280 and 1440 pixels. No horizontal overflow detected. |

The [workspace guide](README.md#pages-navigation-and-media) covers the new modules. [Responsive editing](README.md#responsive-editing) explains which properties are shared. The new Vue controls use the existing content model, permissions and publishing workflow. The editor works with site blocks and records. Figma file import and simultaneous collaborative editing are outside this implementation. Testing left published data and the active site configuration unchanged.

## Visual workspace and admin modules

- [x] Map the Nuxt canvas, Laravel content and draft APIs, permissions and both site modes.
  - [x] Review [Figma's layers and properties](https://help.figma.com/hc/en-us/articles/15297425105303-Explore-design-files), [Canva's click and drag guidance](https://www.canva.dev/docs/apps/supporting-drag-drop/) and [keyboard navigation](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/).
- [x] Build the visual editor
  - [x] Navigate nested layers and open contextual controls from the layer list or the live page.
  - [x] Insert editable, illustrated layouts with a click or a drag. Keep Undo, Redo and draft recovery working.
  - [x] Add zoom and fit without changing published styles or pointer coordinates.
  - [x] Copy styles between compatible layers, preserve dimensions and undo edits from the preview.
- [x] Connect the admin modules
  - [x] Share navigation and keyboard search across the dashboard, editor and modules. Respect the active site mode and role.
  - [x] Align the module dashboard, forms and publishing controls. Protect unfinished work during navigation.
  - [x] Add history to eight content forms and record pickers to Banners, Crop solutions, News and Tips.
- [x] Verify and document
  - [x] Check desktop, tablet and phone layouts in Chromium and test keyboard, touch and pointer workflows.
  - [x] Check types, the production build, browser regressions and Laravel using isolated data.
  - [x] Update the in-app guide and README with controls and limitations.

### Verification on December 19, 2026

| Area | Result |
| --- | --- |
| Nuxt | Production builds and Vue type checking passed. Nuxt reported a CSS sourcemap deprecation and large client chunks. |
| Chromium | All 74 full-site tests and all eight five-area tests passed. The five-area build used a separate working copy. |
| Laravel | All 12 PHP tests passed with 135 assertions. All six browser tests passed against the API with disposable SQLite data, including inserting a layout from Products and reading it as a visitor. |
| Layout and navigation | Inspected the dashboard and canvas using Playwright MCP. Checked horizontal overflow from 320 to 1440 pixels, form history across all eight modules and a switch from the About form to the canvas with unpublished edits. |

The [workspace guide](README.md#design-with-layers-and-layouts) covers layout insertion, selection, zoom and style reuse. The full site remains enabled. Publishing checks used only the in-memory fixture and isolated database.

## Error fixes and backups

- [x] Restore service after the database stopped responding
  - [x] Recover from a separate copy, compare all 17 table checksums and repeat after restart
  - [x] Verify the Windows startup and shutdown commands on an isolated instance
  - [x] Check the public website, admin login, catalog and editor in Chromium
- [x] Fix all 129 Vue and TypeScript diagnostics and add a repeatable type check
- [x] Add superadmin-only [Backups](http://localhost:3000/admin/backups)
  - [x] Create encrypted ZIPs and verify their contents before making downloads available
  - [x] Confirm unauthorized and regular admin requests cannot access backups
  - [x] Restore the first backup in a separate MariaDB instance, compare all tables and verify all 80 images
  - [x] Verify desktop and mobile downloads, remove temporary recovery files and document [recovery](README.md#database-backups)

## Leads database and archive

- [x] Review the current five-area site, full-site rollback and storage
  - [x] Turn off the temporary restriction and restore the full route set
  - [x] Copy the existing admin and published banners into MySQL `leads`
  - [x] Keep the original XAMPP data intact and isolate automated tests
- [x] Engineering
  - [x] Seed missing modules, crop notes, stories and asset references
  - [x] Consolidate repeated products and validate names and URLs
  - [x] Archive removed published content and restore it without overwriting edits
  - [x] Limit confirmed permanent deletion to superadmins
  - [x] Persist drafts, uploads and full-site form submissions
- [x] Design and QA
  - [x] Align the archive and catalog with the existing theme
  - [x] Check both roles, empty lists, filters, navigation and mobile layout
  - [x] Run Laravel and Chromium tests and verify local database counts

## Verification on the full site

- [x] All nine homepage sections are enabled. All 23 saved page blocks are visible.
- [x] MySQL `leads` contains 46 distinct product names and paths, 49 additional crop records, 868 dealers and five homepage banners.
- [x] All 82 original image paths match their database copies. Identical uploads share storage across 80 unique files.
- [x] The production build and 67 Site Studio browser tests passed.
- [x] Five browser tests passed against Laravel with a disposable database. These cover both roles, publishing, restoration, drafts, public navigation, forms, inbox records and private backup downloads.
- [x] Laravel passed 12 tests with 135 assertions. The internal link check covered 120 URLs and 29 displayed image sources.

See the [local setup guide](README.md#1-start-mysql-and-create-leads) for the project database on port 3307. The remaining sections record earlier development milestones.

## Previous five-area mode (disabled)

- [x] Engineering
  - [x] Share one visibility switch across Nuxt and Laravel. Exclude unrelated routes, bundled records and images from the focused build.
  - [x] Filter legacy module data, menu links, block links, styles and page layouts in both API indexes. Reject writes to hidden modules.
  - [x] Preserve original mixed modules for rollback. Keep News and Dealers shared.
- [x] Editing and navigation
  - [x] Provide dashboard shortcuts for Products, News, Dealers / Where to Buy, About LEADS and Real Farmers.
  - [x] Link Real Farmers to the homepage carousel and edit each story's image, title and video.
  - [x] Send search to the product catalog, preserve crop-specific details and fix taps in the mobile menu.
  - [x] Restrict page choices, link destinations, saved drafts, image choices and shared navigation to the current scope.
- [x] QA
  - [x] Test phone and desktop navigation, direct URLs, admin routes, stale content, local draft recovery and publishing in Chromium.
  - [x] Test API filtering, blocked writes and rollback using SQLite in memory.
  - [x] Rebuild with the switch off in a separate local copy and exercise all 67 full-site editor tests.

The eight focused Chromium tests passed. Laravel completed 38 assertions with PHP 8.5 deprecation notices for the existing MySQL SSL configuration. See the [activation and rollback instructions](README.md#activate-or-restore-the-full-site). The tests use local fixtures and do not publish to a live site.

## Draft recovery and block reuse

- [x] 1. Engineering and design review
  - [x] Trace the Nuxt editor, iframe, history, public renderer and Laravel publish path.
  - [x] Inspect the Blocks panel at desktop and phone widths. Compare open-source builders below.
- [x] 2. Protect unpublished work
  - [x] Save a recovery copy per signed-in editor in the current tab. Keep publishing explicit.
  - [x] Offer restore and discard, detect a changed published version and keep Undo available.
  - [x] Handle unavailable storage, publish failures and edits made during publishing.
- [x] 3. Improve the Blocks panel
  - [x] Find blocks by name or content and place new blocks without dragging.
  - [x] Reuse a block on another page with independent styles, shapes and content.
  - [x] Keep homepage order, page-specific components and existing drag controls intact.
- [x] 4. QA and handoff
  - [x] Exercise recovery, publishing, block placement and reuse with the local API fixture.
  - [x] Inspect desktop and phone layouts and check keyboard navigation.
  - [x] Update the guide and README. Run the production build and full Chromium suite.

**Verified on December 17, 2026.** The Nuxt production build and all 67 Chromium tests passed with `npm run test:toolkit` in `frontend`. The seven new cases cover recovery and block editing. All publishing checks used the local in-memory API.

### Builder comparison

| Reference | Previous behavior in Site Studio | Decision |
| --- | --- | --- |
| [GrapesJS storage manager](https://grapesjs.com/docs/modules/Storage.html) saves structured project data, with configurable storage and autosave. | The editor overwrote its preview cache on startup and lost its in-memory history. | Save the same snapshot used for Undo, scoped to the tab and account. |
| [Puck editor API](https://puckeditor.com/docs/editor/api-reference/components/puck) separates changes from publishing. | The save shortcut could publish every page. | Use Ctrl/Cmd+S for a local draft and keep Publish as the explicit live action. |
| [WordPress block tools](https://wordpress.org/documentation/article/work-with-blocks/) and [keyboard actions](https://wordpress.org/documentation/article/keyboard-shortcuts-block-editor/) support block reuse and insertion relative to a selection. | The list required scrolling, tapping a sample always appended it, and duplication omitted per-element styling. | Add search, position selection and reusable copies directly to Blocks. Keep the existing Vue components and content format. |

### Engineering and QA notes

The editor in `frontend/app/pages/admin/builder.vue` shares a snapshot with `useStudioDraft.ts`. The iframe requests the current draft from its parent after loading. The preview works even if browser storage is unavailable. The Laravel endpoints and published page format are unchanged.

| Workflow | Checks |
| --- | --- |
| Recovery | Restore a custom page and undo it in one step. Confirm discard, detect changed published content, switch accounts, and handle invalid storage or quota errors. |
| Publishing | Save from a text field, toolbar or preview without publishing. Keep later edits through a delayed publish and a failed retry. |
| Blocks | Search a hidden carousel by caption, insert by keyboard, paste across pages, undo, redo, delete and duplicate. Check the visitor's rendered copy and shape IDs. |
| Layout | Check the header and Blocks controls for overflow at 320, 360, 390, 412, 768, 820, 1024, 1280 and 1440 CSS pixels. |

The first version kept drafts in one tab. Site Studio now syncs a draft per editor to MySQL and publishes modules together in one transaction. A changed published version triggers a warning. Concurrent drafts are not merged.

## Previous release

- [x] 1. Editor workspace
  - [x] 1.1 Show when edit mode is on and distinguish Preview.
  - [x] 1.2 Fit the desktop canvas into the available space when tools open. Keep drag, drop, and resize coordinates aligned.
  - [x] 1.3 Show tools for the clicked text, image, link, button, or block. Keep the whole block accessible.
  - [x] 1.4 Keep the toolkit open when selecting items in the site view. Preserve the current tool and advanced tab across selections.
- [x] 2. Sidebar
  - [x] 2.1 Give the tools a consistent visual style. Place New page in Blocks.
  - [x] 2.2 Remove Add to from Shapes. Support tapping, dragging, and selecting existing shapes.
- [x] 3. Page building
  - [x] 3.1 Use one font dropdown for the site and share the font list with text tools.
  - [x] 3.2 Add text links and buttons with a page and directory picker.
  - [x] 3.3 Stack and reorder blocks on the current page. Preserve existing page data and homepage order.
  - [x] 3.4 Add reusable carousels with editable slides, images, captions, links, and navigation.
- [x] 4. Verification
  - [x] 4.1 Update the guide and usage instructions.
  - [x] 4.2 Exercise desktop and phone editing, undo, preview, and publish to the local test fixture.
  - [x] 4.3 Run the production build and Site Studio regression suite.

The Nuxt production build and all 57 Chromium tests passed with `npm run test:toolkit` in `frontend`. Publishing used the local in-memory API.
