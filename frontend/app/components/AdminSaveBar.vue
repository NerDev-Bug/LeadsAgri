<script setup lang="ts">
const props = withDefaults(defineProps<{
  dirty: boolean
  dirtyLabel?: string
  saving: boolean
  disabled?: boolean
  history?: { canUndo: boolean, canRedo: boolean, undo: () => void, redo: () => void }
  savedAt?: string | null
  label?: string
}>(), {
  savedAt: null,
  label: 'Save changes',
})

defineEmits<{
  save: []
}>()

const status = computed(() => {
  if (props.saving) return 'Publishing changes…'
  if (props.dirty) return props.dirtyLabel || 'You have unsaved changes'
  if (props.savedAt) return `Published ${props.savedAt}`
  return 'Everything is up to date'
})
</script>

<template>
  <div class="admin-savebar">
    <div class="admin-save-state" role="status">
      <span class="admin-dot" :class="saving ? 'dirty' : dirty ? 'dirty' : 'saved'" />
      <span>{{ status }}</span>
    </div>
    <div class="admin-save-actions">
      <div v-if="history" class="module-history">
        <button class="admin-btn admin-btn-icon" type="button" aria-label="Undo" title="Undo (Ctrl+Z)" :disabled="saving || !history.canUndo" @click="history.undo">
          <AdminIcon name="undo" :size="17" />
        </button>
        <button class="admin-btn admin-btn-icon" type="button" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" :disabled="saving || !history.canRedo" @click="history.redo">
          <AdminIcon name="redo" :size="17" />
        </button>
      </div>
      <slot name="secondary" />
      <button class="admin-btn admin-btn-primary" type="button" :disabled="saving || disabled" @click="$emit('save')">
        <AdminIcon :name="saving ? 'refresh' : 'save'" :size="15" :class="saving ? 'admin-spin' : ''" />
        {{ saving ? 'Saving…' : label }}
      </button>
    </div>
  </div>
</template>
