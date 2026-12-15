<script setup lang="ts">
import { findProduct, productFields, productSpecLabels, studio, type StudioPageBlock } from '~/data/content'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const route = useRoute()
const hybrid = props.block.type === 'hybridDetail'
const detailKey = hybrid ? 'hybridDetail' : 'productDetail'
const page = studio.pages[detailKey]!
const product = findProduct(`/${hybrid ? 'hybrid-rice-seeds' : 'products'}/${route.params.slug}`)

if (!product) {
  throw createError({ statusCode: 404, statusMessage: hybrid ? 'Seed variety not found' : 'Product not found' })
}

useHead({ title: computed(() => `${product[1]} | LEADS Agri`) })

const specKeys = new Map(Object.entries(productSpecLabels).map(([key, label]) => [label, key]))
const specs = computed(() => productFields.flatMap((label, index) => {
  const key = specKeys.get(label)
  const value = product[index]
  if (!key || !value) return []
  const title = page.fields[key] || label
  return title === 'Product' || title === 'Photo' ? [] : [{ label: title, value }]
}))
</script>

<template>
  <div>
    <PageHeading :page-key="detailKey" :title="String(product[1])" :summary="hybrid ? page.fields.summary : String(product[2] || '')" />
    <section>
      <div class="split max-[860px]:grid-cols-1">
        <div class="placeholder h-[250px]">{{ page.fields.packshot }}</div>
        <div>
          <h2>{{ page.fields.overview }}</h2>
          <p>{{ product[10] }}</p>
          <p v-if="product[8]">{{ hybrid ? page.fields.registration : page.fields.activeIngredient }}: {{ product[8] }}</p>
          <p v-if="product[5]">{{ hybrid ? page.fields.size : page.fields.sizes }}: {{ product[5] }}</p>
          <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" :to="page.fields.buyTo || '/where-to-buy'">{{ page.fields.buy }}</NuxtLink>
        </div>
      </div>
      <div class="mt-7 grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <div v-for="spec in specs" :key="spec.label" class="card inside p-4 transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]">
          <small class="muted">{{ spec.label }}</small>
          <p>{{ spec.value }}</p>
        </div>
      </div>
    </section>
  </div>
</template>
