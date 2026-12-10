<script setup lang="ts">
import { studio } from '~/data/content'

const page = studio.pages.about

useHead({ title: `${page.title} | LEADS Agri` })
</script>

<template>
  <div>
    <PageHeading page-key="about" :title="page.title" :summary="page.summary" />
    <section>
      <img v-if="page.image" class="w-full rounded-[18px]" :src="page.image" alt="LEADS Agri farmers in the field">
      <article v-for="block in page.blocks" :key="block.title">
        <h2>{{ block.title }}</h2>
        <p>{{ block.body }}</p>
      </article>
      <p v-if="!page.blocks.length">{{ page.body }}</p>
    </section>
  </div>
</template>
