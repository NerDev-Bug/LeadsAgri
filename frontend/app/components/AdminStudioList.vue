<script setup lang="ts">
const props = defineProps<{ label: string, item: string, separator: string }>()
const model = defineModel<string>({ required: true })
const list = ref<HTMLElement | null>(null)
const items = computed(() => (model.value || '').split(props.separator).map(item => item.trimStart()))

function update(index: number, text?: string) {
  const next = [...items.value]
  if (text === undefined) next.splice(index, 1)
  else next[index] = text.replaceAll(props.separator, ' ')
  model.value = next.join(props.separator)
}

async function add() {
  update(items.value.length, '')
  await nextTick()
  list.value?.querySelectorAll('input')[items.value.length - 1]?.focus()
}
</script>

<template>
  <div ref="list" class="studio-list" role="group" :aria-label="label">
    <span class="admin-label">{{ label }}</span>
    <div v-for="(entry, index) in items" :key="index">
      <input
        :aria-label="`${item} ${index + 1}`" :value="entry" class="admin-input" type="text"
        @input="update(index, ($event.target as HTMLInputElement).value)"
      >
      <button
        class="admin-btn admin-btn-ghost admin-btn-icon" type="button" :aria-label="`Remove ${item} ${index + 1}`"
        :disabled="items.length === 1 && !entry" @click="update(index)"
      >
        <AdminIcon name="trash" :size="14" />
      </button>
    </div>
    <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="add">
      <AdminIcon name="plus" :size="14" /> Add {{ item }}
    </button>
  </div>
</template>

<style scoped>
.studio-list { display: grid; gap: 6px; }
.studio-list > div { display: flex; gap: 6px; }
.studio-list input { min-width: 0; flex: 1; }
</style>
