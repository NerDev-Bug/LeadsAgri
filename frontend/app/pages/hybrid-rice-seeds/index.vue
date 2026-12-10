<script setup lang="ts">
import { findProduct, seeds, studio } from '~/data/content'

const page = studio.pages.hybrid

useHead({ title: `${page.title} | LEADS Agri` })

const varieties = seeds.map(seed => ({
  ...seed,
  details: findProduct(seed.to)?.[10] || seed.text,
}))
</script>

<template>
  <div>
    <PageHeading page-key="hybrid" :title="page.title" :summary="page.summary" />
    <section>
      <div v-if="page.image" class="reference-band">
        <img :src="page.image" :alt="page.fields.bannerAlt">
      </div>
      <h2>{{ page.fields.explore }}</h2>
      <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <NuxtLink v-for="seed in varieties" :key="seed.to" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="seed.to">
          <div class="inside">
            <small>{{ page.fields.type }}</small>
            <h3>{{ seed.title }}</h3>
            <p>{{ seed.details }}</p>
            <b>{{ page.fields.viewDetails }}</b>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
