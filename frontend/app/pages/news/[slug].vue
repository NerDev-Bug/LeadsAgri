<script setup lang="ts">
import { newsArticle } from '~/data/content'

const route = useRoute()
const article = newsArticle(String(route.params.slug))

if (!article) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

useHead({ title: `${article.title} | LEADS Agri` })
</script>

<template>
  <div>
    <PageHeading :title="article.title" :summary="article.summary" />
    <section class="article">
      <img class="cropbanner" :src="article.image" :alt="article.title">
      <p>{{ article.body }}</p>
      <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" to="/news">Back to news</NuxtLink>
    </section>
  </div>
</template>
