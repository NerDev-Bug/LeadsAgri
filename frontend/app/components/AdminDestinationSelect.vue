<script setup lang="ts">
const props = defineProps<{
  modelValue: string
  destinations: Array<{ label: string, to: string }>
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isKnown = computed(() => props.destinations.some(option => option.to === props.modelValue))

function selectDestination(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="admin-destination">
    <select class="admin-select" :value="modelValue" @change="selectDestination">
      <option value="" disabled>Choose a page</option>
      <option v-if="modelValue && !isKnown" :value="modelValue" disabled>Saved link</option>
      <option v-for="option in destinations" :key="option.to" :value="option.to">
        {{ option.label }}
      </option>
    </select>
  </div>
</template>
