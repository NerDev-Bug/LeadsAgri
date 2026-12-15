<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = defineProps<{
  modelValue: string
  destinations: AdminDestination[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isKnown = computed(() => props.destinations.some(option => option.to === props.modelValue))
const custom = computed(() => props.destinations.filter(page => page.custom))
const standard = computed(() => props.destinations.filter(page => !page.custom))

function selectDestination(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="admin-destination">
    <select class="admin-select" :value="modelValue" @change="selectDestination">
      <option value="" disabled>Choose a page</option>
      <option v-if="modelValue && !isKnown" :value="modelValue" disabled>Saved link</option>
      <optgroup v-if="custom.length" label="Your pages">
        <option v-for="page in custom" :key="page.to" :value="page.to">{{ page.label }}</option>
      </optgroup>
      <optgroup label="Site links">
        <option v-for="page in standard" :key="page.to" :value="page.to">{{ page.label }}</option>
      </optgroup>
    </select>
  </div>
</template>
