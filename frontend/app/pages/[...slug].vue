<script setup lang="ts">
import { studio } from '~/data/content'

const route = useRoute()
const requestedPage = String(route.query.previewPage || '')

const pageKey = computed<string>(() => {
  if (requestedPage) return requestedPage

  return Object.keys(studio.pages).find((key) => {
    const page = studio.pages[key]
    return page?.custom && page.route === route.path
  }) || ''
})

if (!pageKey.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useHead({
  title: computed(() => `${studio.pages[pageKey.value]?.title || 'LEADS Agri'} | LEADS Agri`),
})
</script>

<template>
  <StudioPageRenderer :page-key="pageKey" />
</template>
