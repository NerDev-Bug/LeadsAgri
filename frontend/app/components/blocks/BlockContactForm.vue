<script setup lang="ts">
import { studio, type StudioPageBlock } from '~/data/content'
import { errorMessage } from '~/utils/errors'
import { useStudioPreview } from '~/utils/previewQuery'

defineProps<{
  block?: StudioPageBlock
  pageKey?: string
}>()

const page = studio.pages.contact
const client = useSanctumClient()
const preview = useStudioPreview()
const note = ref('')
const pending = ref(false)
const topics = computed(() => (page.fields.topics || '').split('|').map(topic => topic.trim()).filter(Boolean))
const formFields = computed(() => [
  { name: 'name', label: page.fields.fullName, type: 'text' },
  { name: 'email', label: page.fields.email, type: 'email' },
  { name: 'mobile', label: page.fields.mobile, type: 'tel' },
  { name: 'province', label: page.fields.province, type: 'text' },
  { name: 'city', label: page.fields.city, type: 'text' },
])

async function submit(event: Event) {
  if (pending.value) return
  if (preview) {
    note.value = 'Open the live website to send your inquiry.'
    return
  }
  const form = event.currentTarget as HTMLFormElement
  pending.value = true
  note.value = ''
  try {
    await client('/api/inquiries', { method: 'POST', body: Object.fromEntries(new FormData(form)) })
    form.reset()
    note.value = page.fields.success || 'Thank you. Your inquiry has been received.'
  }
  catch (error) {
    note.value = errorMessage(error, 'Could not send your inquiry. Please try again.')
  }
  finally { pending.value = false }
}
</script>

<template>
  <section>
    <form class="contact-fields" @submit.prevent="submit">
      <label v-for="field in formFields" :key="field.name">
        {{ field.label }}
        <input class="w-full" :name="field.name" required :type="field.type" :placeholder="field.label">
      </label>
      <select name="topic" :aria-label="page.fields.inquiryType" required>
        <option value="" disabled selected>{{ page.fields.inquiryType }}</option>
        <option v-for="topic in topics" :key="topic">{{ topic }}</option>
      </select>
      <textarea name="message" :aria-label="page.fields.message" rows="5" maxlength="5000" required :placeholder="page.fields.message" />
      <label class="consent">
        <input name="consent" type="checkbox" required>
        {{ page.fields.consent }}
      </label>
      <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="submit" :disabled="pending">{{ pending ? 'Sending…' : page.fields.submit }}</button>
    </form>
    <p v-if="note" role="status" class="notice mt-4">{{ note }}</p>
  </section>
</template>

<style scoped>
.inquiry { padding: 0; margin: 0; }
.contact-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; max-width: 780px; margin: auto; }
.contact-fields label { font-size: 14px; color: var(--leads-heading); font-weight: 600; }
.contact-fields input:not([type=checkbox]) { display: block; margin-top: 6px; font-weight: 400; }
.contact-fields select { align-self: end; min-width: 0; }
.contact-fields textarea, .consent { grid-column: 1 / -1; }
.contact-fields button { justify-self: start; }
.contact-fields :focus-visible { outline: 2px solid var(--leads-primary); outline-offset: 2px; }
@media (max-width: 640px) { .contact-fields { grid-template-columns: minmax(0, 1fr); } }
</style>
