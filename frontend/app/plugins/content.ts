import { applyContentOverrides, resetContentOverrides } from '~/data/content'

/**
 * Pull published overrides before the first render. Any network or API issue
 * is non-fatal: the bundled fallback content stays in place.
 */
export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig()

  resetContentOverrides()

  try {
    const overrides = await $fetch<Record<string, unknown>>(`${config.public.apiBase}/api/content`, {
      timeout: 2500,
      retry: 0,
    })

    if (overrides && typeof overrides === 'object') {
      applyContentOverrides(overrides)
    }
  }
  catch {
    // Static content remains available when the API is offline.
  }
  finally {
    if (import.meta.client) {
      const previewWindow = window as Window & { __LEADS_CONTENT_READY__?: boolean }
      previewWindow.__LEADS_CONTENT_READY__ = true
      window.dispatchEvent(new Event('leads:content-ready'))
    }
  }
})
