<script setup lang="ts">
const props = withDefaults(defineProps<{
  dirty: boolean
  pending?: boolean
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

const { waiting, busy, discard } = useAdminLive()
const activity = useAdminActivity()
const { push } = useAdminToast()
function loadLatest() {
  if (busy.value || !window.confirm('Discard your unpublished changes and load the latest published version?')) return
  activity.record('discard')
  discard()
  push('Draft discarded. The latest version is open.', 'danger')
}
const status = computed(() => {
  if (props.saving) return 'Publishing changes…'
  if (waiting.value) return 'A newer version is available. Your edits are still here.'
  if (props.dirty) return props.dirtyLabel || 'Unpublished changes'
  if (props.savedAt) return `Published ${props.savedAt}`
  return 'Everything is up to date'
})
</script>

<template>
  <div class="admin-savebar" :class="{ idle: !saving && !dirty && !history?.canRedo }">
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
      <button v-if="waiting && !saving" class="admin-btn admin-btn-danger" type="button" :disabled="busy" @click="loadLatest">
        Load latest version
      </button>
      <button v-else class="admin-btn admin-btn-primary" type="button" :aria-busy="saving || pending" :disabled="saving || disabled" @click="$emit('save')">
        <AdminIcon :name="saving ? 'refresh' : 'save'" :size="15" :class="saving ? 'admin-spin' : ''" />
        {{ saving ? 'Publishing…' : label }}
      </button>
    </div>
  </div>
</template>
