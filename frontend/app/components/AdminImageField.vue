<script setup lang="ts">
import { mediaLocksKey } from '~/composables/useModuleEdits'

withDefaults(defineProps<{
  modelValue?: string | null
  label?: string
}>(), {
  modelValue: '',
  label: 'Image',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  uploading: [busy: boolean]
}>()

const { library, refresh, syncMedia, loading, query, loadError, uploadImage } = useAdminMedia()
const { push } = useAdminToast()
const uploading = ref(false)
const error = ref('')
const galleryOpen = ref(false)
useLiveRefresh('tools', () => !galleryOpen.value || loading.value || uploading.value, syncMedia)
const mediaLocks = inject(mediaLocksKey, null)
const lock = Symbol()
watchEffect((cleanup) => {
  if (mediaLocks && (uploading.value || galleryOpen.value)) {
    mediaLocks.add(lock)
    cleanup(() => mediaLocks.delete(lock))
  }
})
const gallery = ref<HTMLDialogElement | null>(null)
watch(gallery, dialog => {
  if (!dialog) return
  query.value = ''
  dialog.showModal()
  refresh()
}, { flush: 'post' })
function closeGallery() {
  gallery.value?.close()
  galleryOpen.value = false
}

const dragDepth = ref(0)
const dragActive = computed(() => dragDepth.value > 0)

async function uploadFile(file: File) {
  const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name)
  if (!isImage) {
    error.value = 'Choose an image file. Use JPG, PNG, or WebP.'
    return
  }

  uploading.value = true
  emit('uploading', true)
  error.value = ''

  try {
    emit('update:modelValue', await uploadImage(file))
    closeGallery()
    push('Image uploaded to your draft.')
  }
  catch {
    error.value = 'Upload failed. Use a JPG, PNG, or WebP image under 5 MB.'
  }
  finally {
    uploading.value = false
    emit('uploading', false)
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
  closeGallery()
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
      <img v-if="modelValue" :src="modelValue" alt="" loading="lazy" decoding="async">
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
          class="admin-btn admin-btn-danger admin-btn-sm"
          type="button"
          @click="emit('update:modelValue', ''); push('Image cleared from the draft.', 'danger')"
        >
          Clear image
        </button>
      </div>
      <p class="admin-help">Drop an image here. Use a JPG, PNG, or WebP file under 5 MB.</p>
      <p v-if="error" class="admin-error">
        <AdminIcon name="alert" :size="14" />
        {{ error }}
      </p>
    </div>

    <Teleport to="body">
      <dialog
        v-if="galleryOpen" ref="gallery" class="admin-app admin-image-gallery-backdrop"
        aria-label="Choose an image" @cancel.prevent="closeGallery" @click.self="closeGallery"
      >
        <div class="admin-image-gallery">
          <div class="admin-image-gallery-head">
            <div>
              <strong>Choose an image</strong>
              <small>Select an image. You can also upload a file.</small>
            </div>
            <button autofocus class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close image list" @click="closeGallery">
              <AdminIcon name="close" :size="15" />
            </button>
          </div>
          <div class="gallery-search">
            <input v-model="query" aria-label="Search images" type="search" class="admin-input" placeholder="Search images by name">
            <small v-if="loadError">Could not load uploads. Reopen the library to retry.</small>
            <small v-else-if="!library.length">No matches. Try another name or upload an image.</small>
          </div>
          <div class="admin-image-gallery-grid">
            <label class="admin-image-gallery-upload">
              <AdminIcon :name="uploading ? 'refresh' : 'upload'" :size="20" :class="uploading ? 'admin-spin' : ''" />
              <span>{{ uploading ? 'Uploading…' : 'Upload image' }}</span>
              <input type="file" accept="image/*" :disabled="uploading" @change="upload">
            </label>
            <button
              v-for="{ url: image, name } in library"
              :key="image"
              class="admin-image-gallery-item"
              :class="{ 'is-selected': image === modelValue }"
              type="button"
              :aria-label="name"
              :title="name"
              :aria-pressed="image === modelValue"
              @click="choose(image)"
            >
              <img :src="image" alt="" loading="lazy" decoding="async">
            </button>
          </div>
          <p v-if="error" class="admin-error admin-image-gallery-error">
            <AdminIcon name="alert" :size="14" />
            {{ error }}
          </p>
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<style scoped>
.gallery-search { padding: 12px 14px 0; }
.gallery-search small { color: var(--ag-muted); }
</style>
