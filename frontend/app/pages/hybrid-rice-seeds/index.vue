<script setup lang="ts">
import { findProduct, homeBands, seeds } from '~/data/content'

useHead({ title: 'Hybrid Rice Seeds | LEADS Agri' })

const varieties = seeds.map(seed => ({
  ...seed,
  details: findProduct(seed.to)?.[10] || seed.text,
}))
</script>

<template>
  <div>
    <PageHeading
      title="Hybrid Rice Seeds"
      summary="Quality seeds for a promising harvest."
    />
    <section>
      <div class="reference-band">
        <img :src="homeBands[0]" alt="Magandang Ani, Nagsisimula sa Tamang Binhi.">
      </div>
      <h2>Explore Seed Varieties</h2>
      <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="seed in varieties" :key="seed.to" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="seed.to">
          <div class="inside">
            <small>Hybrid Rice Seed</small>
            <h3>{{ seed.title }}</h3>
            <p>{{ seed.details }}</p>
            <b>View details →</b>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
