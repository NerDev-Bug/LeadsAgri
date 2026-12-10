<script setup lang="ts">
import { studio, tips } from '~/data/content'

const page = studio.pages.tips

useHead({ title: `${page.title} | LEADS Agri` })
</script>

<template>
  <div>
    <PageHeading page-key="tips" :title="page.title" :summary="page.summary" />
    <section>
      <div class="tiles tipsgrid w-full max-[860px]:grid-cols-2">
        <NuxtLink v-for="tip in tips" :key="tip.to" class="card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="tip.to">
          <img class="transition duration-500 group-hover:scale-[1.06]" :src="tip.image" :alt="tip.title">
          <div class="inside">
            <b>{{ tip.title }}</b>
            <p>{{ tip.text }}</p>
            <span class="chev">›</span>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
