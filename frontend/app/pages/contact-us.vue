<script setup lang="ts">
import { studio } from '~/data/content'

const page = studio.pages.contact

useHead({ title: `${page.title} | LEADS Agri` })

const sent = ref(false)
const topics = computed(() => page.fields.topics.split('|').map(topic => topic.trim()).filter(Boolean))
const formFields = computed(() => [
  { label: page.fields.fullName, type: 'text' },
  { label: page.fields.email, type: 'email' },
  { label: page.fields.mobile, type: 'text' },
  { label: page.fields.province, type: 'text' },
  { label: page.fields.city, type: 'text' },
])

function submit() {
  sent.value = true
}
</script>

<template>
  <div>
    <PageHeading page-key="contact" :title="page.title" :summary="page.summary" />
    <section>
      <form class="grid max-w-[600px] gap-3" @submit.prevent="submit">
        <label v-for="field in formFields" :key="field.label">
          {{ field.label }}
          <input class="w-full" required :type="field.type" :placeholder="field.label">
        </label>
        <select required>
          <option value="" disabled selected>{{ page.fields.inquiryType }}</option>
          <option v-for="topic in topics" :key="topic">{{ topic }}</option>
        </select>
        <textarea required :placeholder="page.fields.message" />
        <label>
          <input type="checkbox" required>
          {{ page.fields.consent }}
        </label>
        <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="submit">{{ page.fields.submit }}</button>
      </form>
      <p v-if="sent">{{ page.fields.success }}</p>
    </section>
  </div>
</template>
