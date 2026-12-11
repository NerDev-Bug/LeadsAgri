<script setup lang="ts">
import { studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.about
</script>

<template>
  <section>
    <img v-if="page.image" class="w-full rounded-[18px]" :src="page.image" alt="LEADS Agri farmers in the field">
    <article v-for="block in page.blocks" :key="block.title">
      <h2>{{ block.title }}</h2>
      <p>{{ block.body }}</p>
    </article>
    <p v-if="!page.blocks.length">{{ page.body }}</p>
  </section>
</template>
