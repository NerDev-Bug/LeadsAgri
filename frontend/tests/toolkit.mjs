import focus from '../../site-focus.json' with { type: 'json' }

// Run against the routes in the active production build.
if (focus.enabled) await import('./site-focus.test.mjs')
else await import('./studio-toolkit.test.mjs')
