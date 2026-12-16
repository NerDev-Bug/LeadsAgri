# Site Studio task tree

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
