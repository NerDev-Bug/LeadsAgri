<script setup lang="ts">
import { studio, type StudioPageBlock } from '~/data/content'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = computed(() => studio.pages[props.pageKey])

useHead({
  title: computed(() => `${page.value?.title || 'LEADS Agri'} | LEADS Agri`),
})
</script>

<template>
  <PageHeading
    v-if="page"
    :page-key="pageKey"
    :title="page.title"
    :summary="page.summary"
  />
</template>
