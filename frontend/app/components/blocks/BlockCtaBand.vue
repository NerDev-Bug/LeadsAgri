<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const propsData = computed(() => props.block.props as Record<string, string>)
</script>

<template>
  <section
    class="studio-cta-block"
    :style="propsData.backgroundImage ? { backgroundImage: `linear-gradient(110deg, rgba(0,76,51,.94), rgba(8,115,62,.86)), url(${propsData.backgroundImage})` } : undefined"
  >
    <div>
      <h2 v-if="propsData.title">{{ propsData.title }}</h2>
      <p v-if="propsData.text">{{ propsData.text }}</p>
    </div>
    <NuxtLink v-if="propsData.ctaLabel && propsData.ctaTo" class="btn studio-cta-button" :to="propsData.ctaTo">
      {{ propsData.ctaLabel }}
      <span aria-hidden="true">›</span>
    </NuxtLink>
  </section>
</template>
