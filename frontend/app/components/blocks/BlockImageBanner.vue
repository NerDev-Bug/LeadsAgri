<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const propsData = computed(() => props.block.props as Record<string, string>)
const external = computed(() => /^https?:\/\//i.test(propsData.value.linkTo || ''))
</script>

<template>
  <section class="studio-image-banner">
    <a v-if="propsData.image && propsData.linkTo && external" :href="propsData.linkTo" target="_blank" rel="noopener">
      <img :src="propsData.image" :alt="propsData.alt || ''">
    </a>
    <NuxtLink v-else-if="propsData.image && propsData.linkTo" :to="propsData.linkTo">
      <img :src="propsData.image" :alt="propsData.alt || ''">
    </NuxtLink>
    <img v-else-if="propsData.image" :src="propsData.image" :alt="propsData.alt || ''">
  </section>
</template>
