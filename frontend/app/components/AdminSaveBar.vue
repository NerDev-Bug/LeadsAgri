<script setup lang="ts">
const props = withDefaults(defineProps<{
  dirty: boolean
  dirtyLabel?: string
  saving: boolean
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
    <div class="admin-save-state">
      <span class="admin-dot" :class="saving ? 'dirty' : dirty ? 'dirty' : 'saved'" />
      <span>{{ status }}</span>
    </div>
    <div class="admin-save-actions">
      <slot name="secondary" />
      <button class="admin-btn admin-btn-primary" type="button" :disabled="saving" @click="$emit('save')">
        <AdminIcon :name="saving ? 'refresh' : 'save'" :size="15" :class="saving ? 'admin-spin' : ''" />
        {{ saving ? 'Saving…' : label }}
      </button>
    </div>
  </div>
</template>
