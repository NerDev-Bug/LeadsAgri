<script setup lang="ts">
import { catalogProducts, studio, tipBySlug, tips, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.tipDetail
const route = useRoute()
const tip = tipBySlug(String(route.params.slug))

if (!tip) {
  throw createError({ statusCode: 404, statusMessage: 'Tip not found' })
}

useHead({ title: computed(() => `${tip.title} | LEADS Agri`) })

const query = ref('')
const related = computed(() => {
  return catalogProducts.filter((row) => {
    const haystack = `${row[1]} ${row[2]} ${row[10]}`.toLowerCase()
    const words = tip.title.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 3)
    const matchesTopic = words.some(word => haystack.includes(word))
    const matchesQuery = !query.value.trim() || haystack.includes(query.value.trim().toLowerCase())
    return matchesTopic && matchesQuery
  }).slice(0, 12)
})
</script>

<template>
  <div>
    <PageHeading page-key="tipDetail" :title="tip.title" :summary="tip.text" />
    <section>
      <div class="topichead max-[860px]:grid max-[860px]:grid-cols-1">
        <img :src="tip.image" :alt="tip.title">
        <div>
          <h2>{{ page.fields.findTips }}</h2>
          <p>{{ page.fields.findTipsText }}</p>
        </div>
      </div>
      <div class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px]">
        <input v-model="query" :placeholder="page.fields.searchPlaceholder">
      </div>
      <p>{{ related.length }} {{ page.fields.related }}</p>
      <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="row in related" :key="String(row[16])" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, String(row[16]))">
          <div class="inside">
            <small>{{ row[2] }}</small>
            <h3>{{ row[1] }}</h3>
            <p>{{ row[10] }}</p>
            <b>{{ page.fields.viewDetails }}</b>
          </div>
        </NuxtLink>
      </div>
      <p v-if="!related.length">{{ page.fields.empty }}</p>
      <h2>{{ page.fields.otherTips }}</h2>
      <div class="tiles tipsgrid w-full max-[860px]:grid-cols-2">
        <NuxtLink v-for="item in tips" :key="item.to" class="card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, item.to)">
          <img class="transition duration-500 group-hover:scale-[1.06]" :src="item.image" :alt="item.title">
          <div class="inside">
            <b>{{ item.title }}</b>
            <p>{{ item.text }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
