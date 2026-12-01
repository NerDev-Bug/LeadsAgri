<script setup lang="ts">
import { findProduct, productFields } from '~/data/content'

const route = useRoute()
const product = findProduct(`/products/${route.params.slug}`)

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found' })
}

useHead({ title: `${product[1]} | LEADS Agri` })

const specs = productFields
  .map((label, index) => ({ label, value: product[index] }))
  .filter(item => item.value && !['Product', 'Photo'].includes(item.label))
</script>

<template>
  <div>
    <PageHeading :title="String(product[1])" :summary="String(product[2] || '')" />
    <section>
      <div class="split max-[860px]:grid-cols-1">
        <div class="placeholder h-[250px]">Product packshot</div>
        <div>
          <h2>Product Overview</h2>
          <p>{{ product[10] }}</p>
          <p v-if="product[8]">Active ingredient / variety: {{ product[8] }}</p>
          <p v-if="product[5]">Sizes: {{ product[5] }}</p>
          <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" to="/where-to-buy">Where to Buy</NuxtLink>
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
