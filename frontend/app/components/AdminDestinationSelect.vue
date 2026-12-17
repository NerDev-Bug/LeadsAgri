<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = withDefaults(defineProps<{
  modelValue?: string
  destinations: AdminDestination[]
  optional?: boolean
}>(), { modelValue: '' })

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isKnown = computed(() => props.destinations.some(option => option.to === props.modelValue))
const custom = computed(() => props.destinations.filter(page => page.custom))
const groups = computed(() => {
  const grouped = new Map<string, AdminDestination[]>([['Site pages', []]])
  for (const page of props.destinations) {
    if (page.custom) continue
    const group = page.group || 'Site pages'
    if (!grouped.has(group)) grouped.set(group, [])
    grouped.get(group)!.push(page)
  }
  return Array.from(grouped)
})

function selectDestination(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="admin-destination">
    <select class="admin-select" :value="modelValue" @change="selectDestination">
      <option value="" :disabled="!optional">{{ optional ? 'No link' : 'Choose a page' }}</option>
      <option v-if="modelValue && !isKnown" :value="modelValue" disabled>Saved link</option>
      <optgroup v-if="custom.length" label="Your pages">
        <option v-for="page in custom" :key="page.to" :value="page.to">{{ page.label }}</option>
      </optgroup>
      <optgroup v-for="[group, options] in groups" :key="group" :label="group">
        <option v-for="page in options" :key="page.to" :value="page.to">{{ page.label }}</option>
      </optgroup>
    </select>
  </div>
</template>
