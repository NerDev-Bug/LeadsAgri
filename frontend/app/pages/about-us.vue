<script setup lang="ts">
import { aboutStory, banners } from '~/data/content'

useHead({ title: 'About LEADS Agri' })
</script>

<template>
  <div>
    <PageHeading title="About LEADS Agri" summary="30 Years of Growing Together" />
    <section>
      <img class="w-full rounded-[18px]" :src="banners[1] || banners[0]" alt="LEADS Agri farmers in the field">
      <article v-for="block in aboutStory" :key="block.title">
        <h2>{{ block.title }}</h2>
        <p>{{ block.body }}</p>
      </article>
      <p v-if="!aboutStory.length">
        Every farm has unique needs. From choosing the right crop solution to managing challenges in the field, LEADS Agri helps Filipino farmers find practical information for every growing stage.
      </p>
    </section>
  </div>
</template>
