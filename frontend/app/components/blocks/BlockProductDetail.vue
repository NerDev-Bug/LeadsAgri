<script setup lang="ts">
import { asset, catalogProducts, findProduct, productFields, productSpecLabels, productVariants, studio, type StudioPageBlock } from '~/data/content'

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
const variants = productVariants(catalogProducts.find(row => row[1] === product[1]) || product)
const seedImages: Record<string, string> = { 'jackpot-102': 'seedJackpot', 'lav-777': 'seedLav', 'leads-143': 'seedLeads143' }
const photo = computed(() => {
  if (product[3] && /^(https?:\/\/|\/)/.test(product[3])) return product[3]
  const key = seedImages[String(route.params.slug)]
  return hybrid && key ? studio.pages.home.fields[key] || asset(key) : ''
})
const specs = computed(() => productFields.flatMap((label, index) => {
  const key = specKeys.get(label)
  const value = product[index]
  if (!key || !value) return []
  const title = page.fields[key] || label
  return [1, 3, 5, 8, 10].includes(index) ? [] : [{ label: title, value }]
}))
</script>

<template>
  <div>
    <PageHeading :page-key="detailKey" :title="String(product[1])" :summary="hybrid ? page.fields.summary : String(product[2] || '')" />
    <section>
      <div v-if="variants.length > 1" class="mb-5 flex flex-wrap items-center gap-2">
        <strong>{{ page.fields.specCrop }}</strong>
        <NuxtLink v-for="variant in variants" :key="variant[16]!" class="chip" v-bind="studioRecordLink(pageKey, block.id, variant[16]!)"
          :aria-current="variant[16] === product[16] ? 'page' : undefined">
          {{ variant[0] }}
        </NuxtLink>
      </div>
      <div class="split max-[860px]:grid-cols-1">
        <div class="product-art">
          <span class="sr-only">{{ page.fields.packshot }}</span>
          <img v-if="photo" :src="photo" :alt="product[1] || ''" class="h-64 max-w-full object-contain">
          <template v-else>
            <img :src="studio.header.logo" alt="LEADS Agri" class="w-40">
            <strong>{{ product[1] }}</strong>
            <span>{{ product[2] }}</span>
          </template>
        </div>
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

<style scoped>
.product-art {
  min-height: 260px; padding: 24px; border-radius: 24px 0; display: grid; place-items: center;
  align-content: center; gap: 12px; color: var(--leads-heading); background: var(--leads-soft);
  text-align: center; overflow-wrap: anywhere; min-width: 0;
}
.product-art strong { font-size: clamp(22px, 2vw, 32px); line-height: 1.15; }
.chip[aria-current=page] { background: var(--leads-primary); color: white; }
</style>
