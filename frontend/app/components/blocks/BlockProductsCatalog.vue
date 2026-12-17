<script setup lang="ts">
import { catalogProducts, cropNames, productCategories, stageNames, stagesFor, studio, type StudioPageBlock } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.products
const route = useRoute()
const query = ref(String(route.query.q || ''))
watch(() => route.query.q, term => { query.value = String(term || '') })
const crop = ref('')
const category = ref('')
const stage = ref('')

const crops = cropNames()
const categories = productCategories()
const stages = stageNames()

function normalizeCrop(value: string) {
  return value.trim().toLowerCase().replace(/vegetables\b/g, 'vegetable')
}

const stageProducts = computed(() => {
  if (!stage.value) return
  return new Map(crops.map(name => [normalizeCrop(name), new Set(stagesFor(name)
    .filter(item => item.stage === stage.value).map(item => item.name))] as const))
})

const results = computed(() => {
  const needle = normalizeCrop(query.value)
  return catalogProducts.filter((row) => {
    const productCrop = normalizeCrop(row[0] || '')
    if (crop.value && productCrop !== normalizeCrop(crop.value)) return false
    if (stageProducts.value && !stageProducts.value.get(productCrop)?.has(row[1] || '')) return false
    if (category.value && row[2] !== category.value) return false
    if (needle && !normalizeCrop([row[0], row[1], row[2], row[10]].join(' ')).includes(needle)) return false
    return true
  })
})
</script>

<template>
  <section>
    <div class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px] max-[860px]:[&_select]:min-w-0 max-[860px]:[&_select]:flex-[1_1_160px]">
      <input v-model="query" :placeholder="page.fields.search">
      <select v-model="crop">
        <option value="">{{ page.fields.allCrops }}</option>
        <option v-for="name in crops" :key="name">{{ name }}</option>
      </select>
      <select v-model="category">
        <option value="">{{ page.fields.allCategories }}</option>
        <option v-for="name in categories" :key="name">{{ name }}</option>
      </select>
      <select v-model="stage">
        <option value="">{{ page.fields.allStages }}</option>
        <option v-for="name in stages" :key="name">{{ name }}</option>
      </select>
    </div>
    <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
      <NuxtLink v-for="row in results" :key="String(row[16])" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="String(row[16])">
        <div class="inside">
          <small>{{ row[2] }}<template v-if="siteFocus.enabled && row[0]"> · {{ row[0] }}</template></small>
          <h3>{{ row[1] }}</h3>
          <p>{{ row[10] }}</p>
          <b>{{ page.fields.viewDetails }}</b>
        </div>
      </NuxtLink>
    </div>
    <p v-if="!results.length">{{ page.fields.noResults }}</p>
  </section>
</template>
