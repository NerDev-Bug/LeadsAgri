<script setup lang="ts">
import type { AdminToastItem } from '~/composables/useAdminToast'

const props = defineProps<{ toast: AdminToastItem, paused: boolean }>()
const route = useRoute()
const { dismiss } = useAdminToast()
const icons = { success: 'complete', error: 'alert', danger: 'trash', pending: 'clock', info: 'bulb' }
const icon = computed(() => props.toast.inbox === 'inquiries' ? 'mail' : props.toast.inbox ? 'users' : icons[props.toast.tone])
const hovering = ref(false)
const focused = ref(false)
const close = () => dismiss(props.toast.id)
let remaining = props.toast.duration
watch(() => props.paused || hovering.value || focused.value, (paused, _, cleanup) => {
  if (paused) return
  const start = performance.now()
  const timer = setTimeout(close, Math.max(0, remaining))
  cleanup(() => {
    clearTimeout(timer)
    remaining -= performance.now() - start
  })
}, { immediate: true })
</script>

<template>
  <div class="admin-toast" :class="toast.tone" @mouseenter="hovering = true" @mouseleave="hovering = false"
    @focusin="focused = true" @focusout="focused = false" @keydown.esc.stop="close">
    <span class="admin-toast-icon"><AdminIcon :name="icon" :size="18" /></span>
    <div class="admin-toast-message">
      <span :role="toast.tone === 'error' ? 'alert' : 'status'">{{ toast.message }}</span>
      <NuxtLink v-if="toast.inbox && route.path !== '/admin/inbox'" prefetch-on="interaction"
        :to="{ path: '/admin/inbox', query: { tab: toast.inbox } }" @click="close">
        View {{ toast.inbox }} <AdminIcon name="chevronRight" :size="13" />
      </NuxtLink>
    </div>
    <button class="admin-toast-close" type="button" aria-label="Dismiss message" @click="close">
      <AdminIcon name="close" :size="16" />
    </button>
  </div>
</template>
