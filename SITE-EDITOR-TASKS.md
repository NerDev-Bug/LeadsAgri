# Site Studio task tree

## Temporary five-area site

- [x] Engineering
  - [x] Share one visibility switch across Nuxt and Laravel. Exclude unrelated routes, bundled records and images from the focused build.
  - [x] Filter legacy module data, menu links, block links, styles and page layouts in both API indexes. Reject writes to hidden modules.
  - [x] Preserve original mixed modules for rollback. Keep News and Dealers shared.
- [x] Editing and navigation
  - [x] Provide dashboard shortcuts for Products, News, Dealers / Where to Buy, About LEADS and Real Farmers.
  - [x] Link Real Farmers to the homepage carousel and edit each story's image, title and video.
  - [x] Send search to the product catalog, distinguish repeated products by crop and fix taps in the mobile menu.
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

Recovery uses one browser tab. A changed published version triggers a warning. Concurrent drafts are not merged. Publishing still uses separate requests for each content module, so a failed publish can leave some modules updated.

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
