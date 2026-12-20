import focus from '../../site-focus.json' with { type: 'json' }

// Run against the routes in the active production build.
if (focus.enabled) await import('./site-focus.test.mjs')
else {
  // The workbench replaces the former tour, popup and floating drawer UI.
  await import('./workbench.test.mjs')
  await import('./workspace.test.mjs')
  await import('./renovation.test.mjs')
}
