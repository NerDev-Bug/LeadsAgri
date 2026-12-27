<script setup lang="ts" generic="T extends { label: string }">
import Sortable from 'sortablejs'
import { moveItem } from '~/utils/adminList'

const props = defineProps<{ items: T[], fixed?: boolean }>()
const emit = defineEmits<{ change: [items: T[]] }>()
const list = ref<HTMLElement | null>(null)
const positionFor = ref<number | null>(null)
const message = ref('')
let sortable: Sortable | undefined

function move(from: number, to: number) {
  positionFor.value = null
  const next = [...props.items]
  const item = next[from]
  if (!item || !moveItem(next, from, to)) return
  emit('change', next)
  message.value = item.label + ' moved to position ' + (to + 1) + '.'
  nextTick(() => list.value?.querySelectorAll<HTMLButtonElement>('.admin-link-handle')[to]?.focus({ preventScroll: true }))
}

onMounted(() => {
  sortable = Sortable.create(list.value!, {
    handle: '.admin-link-handle',
    draggable: '.admin-link-row',
    animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160,
    ghostClass: 'link-placeholder',
    chosenClass: 'link-moving',
    fallbackTolerance: 5,
    forceFallback: true,
    onStart: () => { positionFor.value = null },
    onEnd({ oldIndex, newIndex, item, from }) {
      if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return
      // Restore the original DOM order before Vue updates the list.
      item.remove()
      from.insertBefore(item, from.children[oldIndex] || null)
      move(oldIndex, newIndex)
    },
  })
})
onBeforeUnmount(() => sortable?.destroy())
</script>

<template>
  <div ref="list" class="admin-link-list">
    <div v-for="(link, index) in items" :key="index" class="admin-link-row">
      <button
        class="admin-link-handle" type="button" :aria-label="'Move ' + link.label" :disabled="items.length < 2"
        title="Drag the link or select its position" :aria-expanded="positionFor === index"
        @click="positionFor = positionFor === index ? null : index"
      >
        <AdminIcon name="grip" :size="18" />
      </button>
      <slot :link="link" :index="index" />
      <button v-if="!fixed" type="button" class="admin-link-remove" :aria-label="'Archive ' + link.label" title="Archive link"
        @click="positionFor = null; emit('change', items.filter((_, i) => i !== index))">
        <AdminIcon name="archive" :size="15" />
      </button>
      <label v-if="positionFor === index" class="link-position">
        Move to
        <select class="admin-select" :value="index" @change="move(index, Number(($event.target as HTMLSelectElement).value))">
          <option v-for="(other, i) in items" :key="i" :value="i">{{ i + 1 }} · {{ other.label }}</option>
        </select>
      </label>
    </div>
  </div>
  <span class="sr-only" role="status">{{ message }}</span>
</template>
