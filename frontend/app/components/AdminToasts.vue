<script setup lang="ts">
const { toasts, dismiss } = useAdminToast()
</script>

<template>
  <div class="admin-toast-stack" aria-live="polite">
    <div v-for="toast in toasts" :key="toast.id" class="admin-toast" :class="toast.tone">
      <span class="admin-toast-icon">
        <AdminIcon :name="toast.tone === 'error' ? 'alert' : toast.tone === 'info' ? 'bulb' : 'check'" :size="17" />
      </span>
      <span class="admin-toast-message">{{ toast.message }}</span>
      <button class="admin-toast-close" type="button" aria-label="Dismiss message" @click="dismiss(toast.id)">
        <AdminIcon name="close" :size="14" />
      </button>
    </div>
  </div>
</template>
