<script setup lang="ts">
import { catalogProducts, cropNames, productCategories, stageNames, stagesFor } from '~/data/content'

useHead({ title: 'All LEADS Products | LEADS Agri' })

const query = ref('')
const crop = ref('')
const category = ref('')
const stage = ref('')

const crops = cropNames()
const categories = productCategories()
const stages = stageNames()

const results = computed(() => {
  const pool = crop.value
    ? stagesFor(crop.value)
    : crops.flatMap(name => stagesFor(name))
  const names = new Set(
    pool.filter(item => !stage.value || item.stage === stage.value).map(item => item.name),
  )
  const needle = query.value.trim().toLowerCase()
  return catalogProducts.filter((row) => {
    if ((crop.value || stage.value) && !names.has(row[1] || '')) return false
    if (category.value && row[2] !== category.value) return false
    if (needle && !String(row[1] || '').toLowerCase().includes(needle)) return false
    return true
  })
})
</script>

<template>
  <div>
    <PageHeading
      title="All LEADS Products"
      summary="Browse LEADS Agri products and find information suited to your crop and farming needs."
    />
    <section>
      <div class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px] max-[860px]:[&_select]:min-w-0 max-[860px]:[&_select]:flex-[1_1_160px]">
        <input v-model="query" placeholder="Search products">
        <select v-model="crop">
          <option value="">All crops</option>
          <option v-for="name in crops" :key="name">{{ name }}</option>
        </select>
        <select v-model="category">
          <option value="">All categories</option>
          <option v-for="name in categories" :key="name">{{ name }}</option>
        </select>
        <select v-model="stage">
          <option value="">All crop stages</option>
          <option v-for="name in stages" :key="name">{{ name }}</option>
        </select>
      </div>
      <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="row in results" :key="String(row[16])" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="String(row[16])">
          <div class="inside">
            <small>{{ row[2] }}</small>
            <h3>{{ row[1] }}</h3>
            <p>{{ row[10] }}</p>
            <b>View details →</b>
          </div>
        </NuxtLink>
      </div>
      <p v-if="!results.length">No results</p>
    </section>
  </div>
</template>
