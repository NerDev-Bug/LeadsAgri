import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync } from 'node:fs'
import { focusedContent, visibleAsset } from './focused-content'

const apiBase = process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000'
// Reload the flag on a dev-server restart even when Node caches JSON modules.
const focus = JSON.parse(readFileSync(new URL('../site-focus.json', import.meta.url), 'utf8'))

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  routeRules: {
    ...Object.fromEntries(['/admin', '/admin/**', '/admin-builder', '/admin-builder/**'].map(path => [path, {
      headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin' },
    }])),
  },
  watch: ['../site-focus.json'],
  devtools: { enabled: false },
  hooks: {
    'build:manifest'(manifest) {
      // Don't prefetch closed editor panels in the server-rendered page.
      // Their client-side imports still load them on first use.
      const editor = manifest['pages/admin-builder/index.vue']
      if (editor) editor.dynamicImports = []
    },
    'vite:extendConfig'(config, { isClient }) {
      // Nuxt 4 sets the old CSS option. Carry it forward to Vite 8 without
      // overriding an explicit dev sourcemap preference.
      if (config.css?.devSourcemap !== undefined) {
        const dev = config.dev ?? {}
        if (!config.dev) Object.assign(config, { dev })
        if (typeof dev.sourcemap !== 'boolean') dev.sourcemap = { css: config.css.devSourcemap, ...dev.sourcemap }
        delete config.css.devSourcemap
      }
      if (!isClient || !config.build) return
      const options = config.build.rolldownOptions ??= {}
      const output = options.output ??= {}
      if (!Array.isArray(output) && output.codeSplitting === undefined) {
        output.codeSplitting = { groups: [{ name: 'site-data', test: /\/app\/data\/site-content\.json$/ }] }
      }
    },
    'pages:extend'(pages) {
      if (!focus.enabled) return
      const allowed = /^(?:index|about-us|where-to-buy|(?:products|news)\/(?:index|\[slug\])|admin-builder\/(?:index|hero|footer)|admin\/(?:index|login|products|news\/(?:index|reels)|dealers|inbox|archive|backups))\.vue$/
      for (const page of [...pages]) {
        const file = page.file?.replaceAll('\\', '/').split('/app/pages/').pop() || ''
        if (!allowed.test(file)) pages.splice(pages.indexOf(page), 1)
      }
    },
  },
  nitro: {
    ignore: focus.enabled
      ? readdirSync(new URL('./public/leads/', import.meta.url))
          .filter(file => !visibleAsset(file))
          .map(file => '**/leads/' + file.replace(/[()]/g, '?'))
      : [],
  },
  modules: ['nuxt-auth-sanctum'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: {
        class: 'scroll-smooth',
      },
    },
  },
  devServer: {
    port: 3000,
  },
  runtimeConfig: {
    adminSignal: '',
    public: {
      apiBase,
    },
  },
  sanctum: {
    baseUrl: apiBase,
    endpoints: {
      login: '/api/login',
      logout: '/api/logout',
      user: '/api/user',
    },
    redirect: {
      onLogin: false,
      keepRequestedRoute: false,
      onLogout: '/admin/login',
      onAuthOnly: '/admin/login',
      onGuestOnly: '/admin',
    },
  },
  vite: {
    plugins: [tailwindcss(), focusedContent(focus.enabled)],
  },
})
