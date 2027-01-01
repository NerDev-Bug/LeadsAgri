<script setup lang="ts">
const { toasts, clear } = useAdminToast()
const current = computed(() => toasts.value[0])
const paused = ref(false)

// Keep one stable slot across admin routes. A queued message starts its own
// timer only when it becomes visible.
watch(() => !!current.value, (showing, _, cleanup) => {
  if (!showing) return
  function visibility() {
    paused.value = document.hidden || !!document.querySelector('dialog[open], .admin-modal-backdrop')
  }
  visibility()
  document.addEventListener('visibilitychange', visibility)
  const dialogs = new MutationObserver(visibility)
  dialogs.observe(document.body, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true })
  cleanup(() => {
    document.removeEventListener('visibilitychange', visibility)
    dialogs.disconnect()
  })
}, { immediate: true })
onBeforeUnmount(clear)
</script>

<template>
  <Teleport to="body">
    <div v-show="!paused" class="admin-toast-stack" role="region" aria-label="Notifications">
      <Transition name="notice" mode="out-in" appear>
        <AdminToastNotice v-if="current" :key="current.id" :toast="current" :paused="paused" />
      </Transition>
    </div>
  </Teleport>
</template>
