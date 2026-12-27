<script setup lang="ts">
import { studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.boss

useHead({ title: computed(() => `${page.title} | LEADS Agri`) })
</script>

<template>
  <section class="boss-wrap">
    <div class="muted">
      <NuxtLink to="/">Home</NuxtLink> / {{ page.fields.breadcrumb }}
    </div>
    <div class="reference-band boss-reference">
      <img :src="page.image" :alt="page.fields.alt">
      <a
        class="reference-hit top-[65%] left-[5%] h-[12%] w-[29%] transition-colors duration-200 hover:bg-white/15"
        :href="page.ctaTo"
        target="_blank"
        rel="noopener"
        :aria-label="`${page.ctaLabel} — Digisaka Seed Distribution Form`"
      />
    </div>
  </section>
</template>
