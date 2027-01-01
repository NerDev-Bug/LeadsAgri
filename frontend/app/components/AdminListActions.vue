<script setup lang="ts" generic="T">
import { moveItem } from '~/utils/adminList'

const items = defineModel<T[]>({ required: true })
const props = defineProps<{ index: number, label: string, removable?: boolean }>()
const emit = defineEmits<{ remove: [] }>()
function move(direction: number) {
  const next = [...items.value]
  if (moveItem(next, props.index, props.index + direction)) items.value = next
}
</script>

<template>
  <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" :title="'Move ' + label + ' up'" :aria-label="'Move ' + label + ' up'" :disabled="index === 0" @click="move(-1)">
    <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
  </button>
  <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" :title="'Move ' + label + ' down'" :aria-label="'Move ' + label + ' down'" :disabled="index === items.length - 1" @click="move(1)">
    <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
  </button>
  <button v-if="removable" class="admin-btn admin-btn-soft admin-btn-icon" type="button" :aria-label="'Archive ' + label" @click="emit('remove')">
    <AdminIcon name="archive" :size="15" />
  </button>
</template>
