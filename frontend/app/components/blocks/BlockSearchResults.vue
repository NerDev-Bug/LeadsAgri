<script setup lang="ts">
import { searchContent, studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.search
const route = useRoute()
const query = ref(String(route.query.q || ''))
const filter = ref('All')

const filters = computed(() => [
  { label: page.fields.filterAll || 'All', value: 'All' },
  { label: page.fields.filterCrops || 'Crop Solutions', value: 'Crop Solutions' },
  { label: page.fields.filterProducts || 'Products', value: 'Products' },
  { label: page.fields.filterSeeds || 'Hybrid Rice Seeds', value: 'Hybrid Rice Seeds' },
  { label: page.fields.filterTips || 'Kaagapay Tips', value: 'Kaagapay Tips' },
  { label: page.fields.filterNews || 'News', value: 'News' },
])

watch(() => route.query.q, (value) => {
  query.value = String(value || '')
})

const results = computed(() => {
  return searchContent(query.value).filter(item => filter.value === 'All' || item.type === filter.value)
})

function submit() {
  navigateTo({ path: '/search', query: { q: query.value } })
}

useHead({ title: computed(() => `${page.title} | LEADS Agri`) })
</script>

<template>
  <div>
    <PageHeading page-key="search" :title="page.title" :summary="query || page.summary" />
    <section>
      <form class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px]" @submit.prevent="submit">
        <input v-model="query" name="q" :placeholder="page.fields.placeholder">
        <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="submit">{{ page.fields.search }}</button>
      </form>
      <div class="toolbar">
        <button
          v-for="item in filters"
          :key="item.value"
          class="chip rounded-full transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#07552e] hover:text-white hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0"
          type="button"
          @click="filter = item.value"
        >
          {{ item.label }}
        </button>
      </div>
      <div v-if="results.length" class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="item in results" :key="item.type + item.to + item.name" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, item.to)">
          <div class="inside">
            <small>{{ item.type }}</small>
            <h3>{{ item.name }}</h3>
            <p>{{ item.description }}</p>
            <b>{{ page.fields.viewDetails }}</b>
          </div>
        </NuxtLink>
      </div>
      <p v-else>{{ page.fields.noResults }}</p>
    </section>
  </div>
</template>
