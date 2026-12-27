<script setup lang="ts">
const props = defineProps<{ labels: string[], noun: string }>()
const list = useTemplateRef('list')

function focusRecord(index: number) {
  const card = list.value?.querySelectorAll<HTMLElement>('.admin-repeat-card')[index]
  if (!card) return
  const first = card.querySelector<HTMLElement>('input:not([disabled],[type=hidden],[type=file]),textarea,select')
  first?.focus({ preventScroll: true })
  card.scrollIntoView({ block: 'start', behavior: 'instant' })
}

function jump(event: Event) {
  const select = event.target as HTMLSelectElement
  if (!select.value) return
  focusRecord(Number(select.value))
  select.value = ''
}
watch(() => props.labels.length, (next, previous) => {
  if (next > previous && previous) focusRecord(next - 1)
}, { flush: 'post' })
</script>

<template>
  <div ref="list" class="admin-repeat-list">
    <label v-if="labels.length" class="record-jump">
      <AdminIcon name="layers" :size="16" />
      <span>Jump to {{ noun }}</span>
      <select class="admin-select" :aria-label="'Jump to ' + noun" @change="jump">
        <option value="">Choose from {{ labels.length }}</option>
        <option v-for="(name, index) in labels" :key="index" :value="index">{{ index + 1 }}. {{ name || 'Untitled ' + noun }}</option>
      </select>
    </label>
    <slot />
  </div>
</template>

<style scoped>
.record-jump { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: flex-start; gap: 9px; padding: 8px 12px; background: #f4f7f6f7; border-bottom: 1px solid var(--ag-line); color: var(--ag-deep); font-size: 13px; font-weight: 650; }
.record-jump select { width: auto; max-width: 470px; flex: 1; font-size: 13px; font-weight: 500; min-width: 0; padding-block: 8px; }
:slotted(.admin-repeat-card) { scroll-margin-top: 64px; }
@media(max-width: 640px) {
  .record-jump { padding-inline: 0; font-size: 12px; }
  .record-jump select { font-size: 16px; }
}
</style>
