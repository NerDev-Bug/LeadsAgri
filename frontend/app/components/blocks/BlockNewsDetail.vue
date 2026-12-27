<script setup lang="ts">
import { newsArticle, studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.newsDetail
const route = useRoute()
const article = newsArticle(String(route.params.slug))

if (!article) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

useHead({ title: computed(() => `${article.title} | LEADS Agri`) })
</script>

<template>
  <div>
    <PageHeading page-key="newsDetail" :title="article.title" :summary="article.summary" />
    <section class="article">
      <img class="cropbanner" :src="article.image" :alt="article.title">
      <p>{{ article.body }}</p>
      <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" :to="page.fields.backTo || '/news'">{{ page.fields.back }}</NuxtLink>
    </section>
  </div>
</template>
