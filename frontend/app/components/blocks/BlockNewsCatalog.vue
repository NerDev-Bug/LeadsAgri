<script setup lang="ts">
import { newsCards, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()
</script>

<template>
  <section>
    <div class="tiles newsgrid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
      <NuxtLink v-for="article in newsCards" :key="article.to" class="card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, article.to)">
        <img class="max-[1100px]:h-auto transition duration-500 group-hover:scale-[1.06]" :src="article.image" :alt="article.title">
        <div class="inside">
          <b>{{ article.title }}</b>
          <p>{{ article.text }}</p>
          <span class="chev">›</span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
