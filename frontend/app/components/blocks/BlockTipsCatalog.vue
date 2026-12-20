<script setup lang="ts">
import { tips, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()
</script>

<template>
  <section>
    <div class="tiles tipsgrid w-full max-[860px]:grid-cols-2">
      <NuxtLink v-for="tip in tips" :key="tip.to" class="card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, tip.to)">
        <img class="transition duration-500 group-hover:scale-[1.06]" :src="tip.image" :alt="tip.title">
        <div class="inside">
          <b>{{ tip.title }}</b>
          <p>{{ tip.text }}</p>
          <span class="chev">›</span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
