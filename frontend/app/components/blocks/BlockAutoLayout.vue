<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'
import { carouselSlides } from '~/utils/studioCarousel'

const props = defineProps<{ block: StudioPageBlock, pageKey: string }>()
const fields = computed(() => props.block.props)
function dimension(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(80, value)) : fallback
}
const layout = computed(() => ({
  '--gap': dimension(fields.value.gap, 20) + 'px',
  '--padding': dimension(fields.value.padding, 24) + 'px',
  '--columns': Math.max(1, Math.min(4, Math.round(dimension(fields.value.columns, 3)))),
}))
</script>

<template>
  <section class="auto-layout" :style="layout">
    <article v-for="item in carouselSlides(fields.slides)" :key="item.id" :data-studio-item="item.id">
      <img v-if="item.image" :src="item.image" :alt="item.alt || ''">
      <div>
        <h3 v-if="item.title">{{ item.title }}</h3>
        <p v-if="item.caption">{{ item.caption }}</p>
        <NuxtLink v-if="item.ctaTo && item.ctaLabel" class="btn" :to="item.ctaTo">{{ item.ctaLabel }}</NuxtLink>
      </div>
    </article>
  </section>
</template>

<style scoped>
.auto-layout { max-width: 1320px; display: grid; margin: auto; padding: clamp(28px, 4vw, 64px) 6%; gap: var(--gap);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, max(210px, (100% + var(--gap)) / var(--columns) - var(--gap))), 1fr)); }
article { display: flex; flex-direction: column; background: white; border: 1px solid #173e2921; border-radius: 18px; min-width: 0; overflow: clip; overflow-wrap: anywhere; }
article > div { flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; padding: min(20%, var(--padding)); }
article img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
h3 { color: var(--leads-heading); font-weight: 750; font-size: clamp(20px, 2.2vw, 30px); line-height: 1.12; margin: 0; letter-spacing: -.025em; }
p { white-space: pre-line; line-height: 1.6; margin: 0; color: var(--leads-body); }
.btn { margin-top: auto; max-width: 100%; white-space: normal; }
</style>
