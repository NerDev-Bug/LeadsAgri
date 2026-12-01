import tailwindcss from '@tailwindcss/vite'

const apiBase = process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },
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
    public: {
      apiBase,
    },
  },
  sanctum: {
    baseUrl: apiBase,
  },
  vite: {
    plugins: [tailwindcss()],
  },
})
