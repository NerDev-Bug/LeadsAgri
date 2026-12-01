<script setup lang="ts">
import { searchContent } from '~/data/content'

const route = useRoute()
const query = ref(String(route.query.q || ''))
const filter = ref('All')
const filters = ['All', 'Crop Solutions', 'Products', 'Hybrid Rice Seeds', 'Kaagapay Tips', 'News']

watch(() => route.query.q, (value) => {
  query.value = String(value || '')
})

const results = computed(() => {
  return searchContent(query.value).filter(item => filter.value === 'All' || item.type === filter.value)
})

function submit() {
  navigateTo({ path: '/search', query: { q: query.value } })
}

useHead({ title: 'Search | LEADS Agri' })
</script>

<template>
  <div>
    <PageHeading title="Search results" :summary="query || 'Search crops, products, and farming information.'" />
    <section>
      <form class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px]" @submit.prevent="submit">
        <input v-model="query" name="q">
        <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="submit">Search</button>
      </form>
      <div class="toolbar">
        <button
          v-for="item in filters"
          :key="item"
          class="chip rounded-full transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#07552e] hover:text-white hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0"
          type="button"
          @click="filter = item"
        >
          {{ item }}
        </button>
      </div>
      <div v-if="results.length" class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="item in results" :key="item.type + item.to + item.name" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="item.to">
          <div class="inside">
            <small>{{ item.type }}</small>
            <h3>{{ item.name }}</h3>
            <p>{{ item.description }}</p>
            <b>View details →</b>
          </div>
        </NuxtLink>
      </div>
      <p v-else>No matching results. Try another keyword.</p>
    </section>
  </div>
</template>
