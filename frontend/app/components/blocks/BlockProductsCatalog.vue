<script setup lang="ts">
import { productVariants, catalogProducts, cropNames, productCategories, stageNames, stagesFor, studio, type StudioPageBlock } from '~/data/content'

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
  return catalogProducts.flatMap((base) => {
    const match = productVariants(base).find((row) => {
      const productCrop = normalizeCrop(row[0] || '')
      if (crop.value && productCrop !== normalizeCrop(crop.value)) return false
      if (stageProducts.value && !stageProducts.value.get(productCrop)?.has(row[1] || '')) return false
      if (category.value && row[2] !== category.value) return false
      if (needle && !normalizeCrop([row[0], row[1], row[2], row[10]].join(' ')).includes(needle)) return false
      return true
    })
    return match ? [match] : []
  })
})
</script>

<template>
  <section>
    <div class="toolbar max-[860px]:[&_input]:min-w-0 max-[860px]:[&_input]:flex-[1_1_160px] max-[860px]:[&_select]:min-w-0 max-[860px]:[&_select]:flex-[1_1_160px]">
      <input v-model="query" :aria-label="page.fields.search" :placeholder="page.fields.search">
      <select v-model="crop" :aria-label="page.fields.allCrops">
        <option value="">{{ page.fields.allCrops }}</option>
        <option v-for="name in crops" :key="name">{{ name }}</option>
      </select>
      <select v-model="category" :aria-label="page.fields.allCategories">
        <option value="">{{ page.fields.allCategories }}</option>
        <option v-for="name in categories" :key="name">{{ name }}</option>
      </select>
      <select v-model="stage" :aria-label="page.fields.allStages">
        <option value="">{{ page.fields.allStages }}</option>
        <option v-for="name in stages" :key="name">{{ name }}</option>
      </select>
    </div>
    <div class="product-grid">
      <NuxtLink v-for="row in results" :key="String(row[16])" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="String(row[16])">
        <div class="inside">
          <small>{{ row[2] }}<template v-if="row[0]"> · {{ row[0] }}</template></small>
          <h3>{{ row[1] }}</h3>
          <p class="line-clamp-4">{{ row[10] }}</p>
          <b>{{ page.fields.viewDetails }}</b>
        </div>
      </NuxtLink>
    </div>
    <p v-if="!results.length">{{ page.fields.noResults }}</p>
  </section>
</template>

<style scoped>
.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: 18px; }
.product-grid .inside { display: flex; flex-direction: column; height: 100%; gap: 10px; overflow-wrap: anywhere; }
.product-grid h3 { color: var(--leads-heading); font-weight: 700; font-size: 1.15rem; margin: 0; }
.product-grid small { color: var(--leads-primary); font-weight: 600; }
.product-grid b { margin-top: auto; padding-top: 6px; color: var(--leads-primary); }
.toolbar > * { min-width: 0; flex: 1 1 175px; }
</style>
