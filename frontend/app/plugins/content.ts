import { applyContentOverrides, resetContentOverrides } from '~/data/content'

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig()
  const revisions = useState<Record<string, number>>('content-revisions', () => ({}))
  try {
    const data = await $fetch<Record<string, unknown>>(config.public.apiBase + '/api/content', {
      timeout: 8000, retry: 0,
    })
    if (!data || Array.isArray(data)) throw new Error('Missing site data')
    resetContentOverrides()
    applyContentOverrides(data)
    revisions.value = (data._revisions || {}) as Record<string, number>
  }
  catch {
    // Never show archived records from the initial spreadsheet during downtime.
    throw createError({ statusCode: 503, statusMessage: 'Website content is temporarily unavailable. Please retry shortly.' })
  }
  if (import.meta.client) {
    const previewWindow = window as Window & { __LEADS_CONTENT_READY__?: boolean }
    previewWindow.__LEADS_CONTENT_READY__ = true
    window.dispatchEvent(new Event('leads:content-ready'))
  }
})
