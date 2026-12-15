<script setup lang="ts">
import { studio } from '~/data/content'

const props = defineProps<{
  title: string
  summary?: string
  pageKey?: string
}>()

const page = computed(() => props.pageKey ? studio.pages[props.pageKey] : null)
const homeLabel = computed(() => studio.header.nav.find(link => link.to === '/')?.label || 'Home')

const headingStyle = computed(() => {
  const image = page.value?.backgroundImage
  if (!image) return undefined

  return {
    backgroundImage: `linear-gradient(110deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.7)), url(${image})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
})
</script>

<template>
  <div class="pagehead max-[860px]:px-[5%] max-[860px]:py-7" :style="headingStyle">
    <NuxtLink to="/">{{ homeLabel }}</NuxtLink> / {{ title }}
    <h1 class="max-[860px]:text-[32px]">{{ title }}</h1>
    <p v-if="summary">{{ summary }}</p>
  </div>
</template>
