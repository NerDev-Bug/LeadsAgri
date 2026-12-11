<script setup lang="ts">
import { imageLibrary } from '~/data/content'

withDefaults(defineProps<{
  modelValue?: string | null
  label?: string
}>(), {
  modelValue: '',
  label: 'Image',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const client = useSanctumClient()
const uploading = ref(false)
const error = ref('')
const galleryOpen = ref(false)
const dragDepth = ref(0)
const dragActive = computed(() => dragDepth.value > 0)
const library = [...new Set(Object.values(imageLibrary).filter(Boolean))]

async function uploadFile(file: File) {
  const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name)
  if (!isImage) {
    error.value = 'Choose an image file. Use JPG, PNG, or WebP.'
    return
  }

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
    galleryOpen.value = false
  }
  catch {
    error.value = 'Upload failed. Use a JPG, PNG, or WebP image under 5 MB.'
  }
  finally {
    uploading.value = false
  }
}

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) await uploadFile(file)
  input.value = ''
}

function onDragEnter() {
  dragDepth.value += 1
}

function onDragLeave() {
  dragDepth.value = Math.max(0, dragDepth.value - 1)
}

async function onDrop(event: DragEvent) {
  dragDepth.value = 0
  const file = event.dataTransfer?.files?.[0]
  if (file) await uploadFile(file)
}

function choose(image: string) {
  emit('update:modelValue', image)
  galleryOpen.value = false
}
</script>

<template>
  <div
    class="admin-image-field"
    :class="{ 'is-dragging': dragActive }"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <div class="admin-image-preview">
      <img v-if="modelValue" :src="modelValue" alt="">
      <span v-else>No image</span>
      <span v-if="dragActive" class="admin-image-drop-hint">Drop image here</span>
      <span v-else-if="uploading" class="admin-image-drop-hint">Uploading…</span>
    </div>

    <div class="admin-image-controls">
      <span class="admin-label">{{ label }}</span>
      <div class="admin-image-actions">
        <label class="admin-btn admin-btn-soft admin-btn-sm admin-upload-btn">
          <AdminIcon :name="uploading ? 'refresh' : 'upload'" :size="14" :class="uploading ? 'admin-spin' : ''" />
          {{ uploading ? 'Uploading…' : 'Upload image' }}
          <input type="file" accept="image/*" :disabled="uploading" @change="upload">
        </label>
        <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="galleryOpen = true">
          <AdminIcon name="image" :size="14" />
          Choose image
        </button>
        <button
          v-if="modelValue"
          class="admin-btn admin-btn-ghost admin-btn-sm"
          type="button"
          @click="emit('update:modelValue', '')"
        >
          Remove
        </button>
      </div>
      <p class="admin-help">Drag an image here, or use the buttons. Use JPG, PNG, or WebP under 5 MB.</p>
      <p v-if="error" class="admin-error">
        <AdminIcon name="alert" :size="14" />
        {{ error }}
      </p>
    </div>

    <Teleport to="body">
      <div v-if="galleryOpen" class="admin-image-gallery-backdrop" @click.self="galleryOpen = false">
        <div class="admin-image-gallery" role="dialog" aria-modal="true" aria-label="Choose an image">
          <div class="admin-image-gallery-head">
            <div>
              <strong>Choose an image</strong>
              <small>Select an image, or upload a new one.</small>
            </div>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close image list" @click="galleryOpen = false">
              <AdminIcon name="close" :size="15" />
            </button>
          </div>
          <div class="admin-image-gallery-grid">
            <label class="admin-image-gallery-upload">
              <AdminIcon :name="uploading ? 'refresh' : 'upload'" :size="20" :class="uploading ? 'admin-spin' : ''" />
              <span>{{ uploading ? 'Uploading…' : 'Upload image' }}</span>
              <input type="file" accept="image/*" :disabled="uploading" @change="upload">
            </label>
            <button
              v-for="image in library"
              :key="image"
              class="admin-image-gallery-item"
              :class="{ 'is-selected': image === modelValue }"
              type="button"
              aria-label="Choose this image"
              @click="choose(image)"
            >
              <img :src="image" alt="">
            </button>
          </div>
          <p v-if="error" class="admin-error admin-image-gallery-error">
            <AdminIcon name="alert" :size="14" />
            {{ error }}
          </p>
        </div>
      </div>
    </Teleport>
  </div>
</template>
