<script setup lang="ts">
import { studio } from '~/data/content'

const page = studio.pages.careers

useHead({ title: `${page.title} | LEADS Agri` })
</script>

<template>
  <div>
    <PageHeading page-key="careers" :title="page.title" :summary="page.summary" />
    <section>
      <p>{{ page.body }}</p>
      <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" :to="page.ctaTo">{{ page.ctaLabel }}</NuxtLink>
    </section>
  </div>
</template>
