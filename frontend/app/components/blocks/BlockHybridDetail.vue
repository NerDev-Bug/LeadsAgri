<script setup lang="ts">
import { findProduct, productFields, studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const route = useRoute()
const page = studio.pages.hybridDetail
const product = findProduct(`/hybrid-rice-seeds/${route.params.slug}`)

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Seed variety not found' })
}

useHead({ title: computed(() => `${product[1]} | LEADS Agri`) })

const specLabels: Record<string, string> = {
  Crop: page.fields.specCrop || 'Crop',
  Product: page.fields.specProduct || 'Product',
  Category: page.fields.specCategory || 'Category',
  Registration: page.fields.specRegistration || 'Registration',
  'Available sizes': page.fields.specSizes || 'Available sizes',
  'Mode of action': page.fields.specMode || 'Mode of action',
  'MoA group': page.fields.specMoa || 'MoA group',
  'Active ingredient / variety': page.fields.specActive || 'Active ingredient / variety',
  Formulation: page.fields.specFormulation || 'Formulation',
  Description: page.fields.specDescription || 'Description',
}

const specs = productFields
  .map((label, index) => ({ label: specLabels[label] || label, value: product[index] }))
  .filter(item => item.value && !['Product', 'Photo'].includes(item.label))
</script>

<template>
  <div>
    <PageHeading page-key="hybridDetail" :title="String(product[1])" :summary="page.fields.summary" />
    <section>
      <div class="split max-[860px]:grid-cols-1">
        <div class="placeholder h-[250px]">{{ page.fields.packshot }}</div>
        <div>
          <h2>{{ page.fields.overview }}</h2>
          <p>{{ product[10] }}</p>
          <p v-if="product[8]">{{ page.fields.registration }}: {{ product[8] }}</p>
          <p v-if="product[5]">{{ page.fields.size }}: {{ product[5] }}</p>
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
