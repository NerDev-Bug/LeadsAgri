import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync } from 'node:fs'
import { focusedContent, visibleAsset } from './focused-content'

const apiBase = process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000'
// Reload the flag on a dev-server restart even when Node caches JSON modules.
const focus = JSON.parse(readFileSync(new URL('../site-focus.json', import.meta.url), 'utf8'))

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  watch: ['../site-focus.json'],
  devtools: { enabled: false },
  hooks: {
    'pages:extend'(pages) {
      if (!focus.enabled) return
      const allowed = /^(?:index|about-us|where-to-buy|(?:products|news)\/(?:index|\[slug\])|admin\/(?:index|builder|login|products|news|dealers|hero|footer|archive|backups))\.vue$/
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
  css: ['~/assets/css/main.css', '~/assets/css/admin.css'],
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
      onLogin: '/admin',
      onLogout: '/admin/login',
      onAuthOnly: '/admin/login',
      onGuestOnly: '/admin',
    },
  },
  vite: {
    plugins: [tailwindcss(), ...(focus.enabled ? [focusedContent()] : [])],
  },
})
