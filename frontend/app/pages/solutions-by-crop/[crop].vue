<script setup lang="ts">
import { asset, cropBySlug, stagesFor } from '~/data/content'

const route = useRoute()
const crop = cropBySlug(String(route.params.crop))

if (!crop) {
  throw createError({ statusCode: 404, statusMessage: 'Crop not found' })
}

const selected = crop

useHead({ title: `${selected.title} Solutions | LEADS Agri` })

const grouped = computed(() => {
  const groups = new Map<string, { summary: string, products: ReturnType<typeof stagesFor> }>()
  for (const item of stagesFor(selected.title)) {
    const current = groups.get(item.stage) || { summary: item.summary, products: [] }
    current.products.push(item)
    groups.set(item.stage, current)
  }
  return [...groups.entries()]
})
</script>

<template>
  <div>
    <PageHeading :title="`${selected.title} Solutions`" :summary="selected.text" />
    <section>
      <img v-if="asset(selected.title)" class="cropbanner transition duration-500" :src="asset(selected.title)" :alt="selected.title">
      <h2>Your Crop Journey</h2>
      <p>Select a growing stage to see its purpose, key crop challenges, and relevant LEADS Agri products.</p>
      <details v-for="[stage, group] in grouped" :key="stage" open>
        <summary class="bg-[#eaf3e5] p-4 font-bold">{{ stage }}</summary>
        <p>{{ group.summary }}</p>
        <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
          <NuxtLink v-for="item in group.products" :key="item.name + item.to" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" :to="item.to">
            <div class="inside">
              <small>{{ item.category }}</small>
              <h3>{{ item.name }}</h3>
              <p>{{ item.description }}</p>
              <b>View details →</b>
            </div>
          </NuxtLink>
        </div>
      </details>
    </section>
  </div>
</template>
