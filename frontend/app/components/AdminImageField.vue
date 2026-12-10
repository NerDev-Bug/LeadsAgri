<script setup lang="ts">
import { useId } from 'vue'
import { imageLibrary } from '~/data/content'

const props = withDefaults(defineProps<{
  modelValue: string
  label?: string
}>(), {
  label: 'Image',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const client = useSanctumClient()
const uploading = ref(false)
const error = ref('')
const listId = `images-${useId()}`
const library = [...new Set(Object.values(imageLibrary))]

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  uploading.value = true
  error.value = ''

  try {
    const form = new FormData()
    form.append('file', file)
    const result = await client<{ url: string }>('/api/admin/media', {
      method: 'POST',
      body: form,
    })
    emit('update:modelValue', result.url)
  }
  catch {
    error.value = 'Upload failed. Use a JPG, PNG, or WebP image under 5 MB.'
  }
  finally {
    uploading.value = false
    input.value = ''
  }
}
</script>

<template>
  <div class="admin-image-field">
    <div class="admin-image-preview">
      <img v-if="modelValue" :src="modelValue" alt="">
      <span v-else>No image</span>
    </div>
    <div class="admin-image-controls">
      <span class="admin-label">{{ label }}</span>
      <input
        :value="modelValue || undefined"
        class="admin-input"
        type="text"
        :list="listId"
        placeholder="/leads/banner-1.webp or https://…"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      >
      <datalist :id="listId">
        <option v-for="image in library" :key="image" :value="image" />
      </datalist>
      <div class="admin-image-actions">
        <label class="admin-btn admin-btn-soft admin-btn-sm admin-upload-btn">
          <AdminIcon :name="uploading ? 'refresh' : 'upload'" :size="14" :class="uploading ? 'admin-spin' : ''" />
          {{ uploading ? 'Uploading…' : 'Upload image' }}
          <input type="file" accept="image/*" :disabled="uploading" @change="upload">
        </label>
        <button
          v-if="modelValue"
          class="admin-btn admin-btn-ghost admin-btn-sm"
          type="button"
          @click="emit('update:modelValue', '')"
        >
          Remove
        </button>
      </div>
      <p class="admin-help">Use a bundled asset or upload a new image (max 5 MB).</p>
      <p v-if="error" class="admin-error">
        <AdminIcon name="alert" :size="14" />
        {{ error }}
      </p>
    </div>
  </div>
</template>
