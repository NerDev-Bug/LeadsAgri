<script setup lang="ts">
import type { StudioDrag, StudioLayer } from '~/types/admin'
import { siteFocus } from '~/utils/siteFocus'

const props = defineProps<{
  rows: StudioLayer[]
  options: { type: string, icon: string, label: string }[]
  drag: StudioDrag | null
  copiedLabel: string
  selectedId?: string
}>()
const emit = defineEmits<{
  newPage: []
  select: [id: string, type: string]
  add: [type: string, slot: number]
  copy: [id: string]
  paste: [slot: number]
  clearCopy: []
  move: [from: number, to: number]
  toggle: [id: string]
  drag: [event: DragEvent, item: StudioDrag]
  drop: [slot: number]
  end: []
}>()

const adding = ref(false)
const marker = ref<number | null>(null)
const count = computed(() => props.rows.length)
const query = ref('')
const search = useTemplateRef('search')
const paste = useTemplateRef('paste')
const filter = computed(() => query.value.trim().toLowerCase())
const matches = computed(() => {
  if (!filter.value) return props.rows
  return props.rows.filter(row =>
    [row.label, row.detail, row.searchText, row.hidden ? 'hidden' : '']
      .some(text => text?.toLowerCase().includes(filter.value)),
  )
})
const position = ref('end')
const anchors = computed(() => props.rows.slice(0, -1))
const slot = computed(() => {
  if (position.value === 'start') return 0
  const after = anchors.value.find(row => row.id === position.value)
  return after ? after.index + 1 : count.value
})
watch(anchors, rows => {
  if (position.value !== 'start' && !rows.some(row => row.id === position.value)) {
    position.value = 'end'
  }
})

function clearSearch() {
  query.value = ''
  search.value?.focus()
}

function escapeSearch(event: KeyboardEvent) {
  if (!query.value) return
  event.stopPropagation()
  clearSearch()
}

async function copyBlock(id: string) {
  emit('copy', id)
  await nextTick()
  paste.value?.scrollIntoView({ block: 'center' })
  paste.value?.focus({ preventScroll: true })
}

watch(() => props.drag, () => { marker.value = null })

function mark(event: DragEvent, row: StudioLayer) {
  if (!props.drag || filter.value) return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  marker.value = row.index + (event.clientY >= rect.top + rect.height / 2 ? 1 : 0)
}

function drop() {
  if (marker.value === null) return
  emit('drop', marker.value)
  marker.value = null
}
</script>

<template>
  <div class="studio-layers-body" @dragleave.self="marker = null">
    <div class="block-actions">
      <button class="studio-add" type="button" :aria-expanded="adding" @click="adding = !adding">
        <AdminIcon :name="adding ? 'close' : 'plus'" :size="16" />{{ adding ? 'Close list' : 'Add block' }}
      </button>
      <button v-if="!siteFocus.enabled" type="button" @click="emit('newPage')">
        <AdminIcon name="pageAdd" :size="16" />New page
      </button>
    </div>
    <label v-if="(adding || copiedLabel) && count" class="block-position">
      Position
      <select v-model="position" aria-label="Insert position">
        <option value="end">End of page</option>
        <option value="start">Start of page</option>
        <option v-for="row in anchors" :key="row.id" :value="row.id">
          After {{ row.index + 1 }}. {{ row.label }}{{ row.detail ? ' — ' + row.detail.slice(0, 40) : '' }}
        </option>
      </select>
    </label>
    <div v-if="copiedLabel" class="block-clipboard">
      <span role="status"><small>Copied</small>{{ copiedLabel }}</span>
      <button ref="paste" type="button" class="paste" @click="emit('paste', slot)">Paste block</button>
      <button type="button" aria-label="Clear copied block" title="Clear copied block" @click="emit('clearCopy')">
        <AdminIcon name="close" :size="15" />
      </button>
    </div>
    <template v-if="adding">
      <p>Choose a block or drag it to the line on the page.</p>
      <div class="studio-library">
        <AdminStudioSample
          v-for="item in options" :key="item.type" :item="item" draggable="true"
          @dragstart="emit('drag', $event, { kind: 'add', type: item.type, label: item.label })"
          @dragend="emit('end')" @click="emit('add', item.type, slot)"
        />
      </div>
    </template>
    <div class="stack-title">
      <strong>On this page</strong>
      <span role="status">{{ filter ? matches.length + ' of ' : '' }}{{ count }} {{ count === 1 ? 'block' : 'blocks' }}</span>
    </div>
    <div v-if="count" class="block-search">
      <AdminIcon name="search" :size="16" />
      <input ref="search" v-model="query" type="search" placeholder="Find a block or text" aria-label="Search page blocks"
        @keydown.esc="escapeSearch">
      <button v-if="query" type="button" aria-label="Clear search" @click="clearSearch">
        <AdminIcon name="close" :size="15" />
      </button>
    </div>
    <p v-if="filter && matches.length">Clear search to reorder blocks.</p>
    <div v-if="count && !matches.length" class="studio-empty-list">No matching blocks. Try another name or phrase.</div>
    <div
      v-for="row in matches" :key="row.id" class="studio-layer-row" role="group"
      :aria-label="(row.index + 1) + '. ' + row.label + (row.detail ? ' — ' + row.detail.slice(0, 60) : '')"
      :class="{ 'is-hidden': row.hidden, 'is-selected': row.id === selectedId, 'drop-before': marker === row.index,
        'drop-after': marker === count && row.index === count - 1, 'is-dragging': drag?.kind === 'move' && drag.index === row.index }"
      :draggable="!filter"
      @dragstart="emit('drag', $event, { kind: 'move', index: row.index, label: row.label })"
      @dragover.prevent="mark($event, row)" @drop.prevent="drop" @dragend="emit('end')"
    >
      <button class="studio-layer-select" type="button" :aria-current="row.id === selectedId ? 'true' : undefined" @click="emit('select', row.id, row.type)">
        <AdminIcon v-if="!filter" name="grip" :size="15" />
        <span class="studio-thumbnail">
          <img v-if="row.thumbnail" :src="row.thumbnail" draggable="false" alt="">
          <AdminIcon v-else :name="row.icon" :size="20" />
        </span>
        <span class="layer-name">
          <span>{{ row.label }}</span>
          <small v-if="row.hidden">Hidden</small>
          <small v-else-if="row.detail">{{ row.detail }}</small>
        </span>
      </button>
      <div class="studio-layer-actions">
        <button v-if="row.canCopy" type="button" aria-label="Copy block" title="Copy block to use on any page" @click="copyBlock(row.id)">
          <AdminIcon name="copy" :size="15" />
        </button>
        <button v-if="row.hidden !== undefined" type="button" :aria-label="row.hidden ? 'Show block' : 'Hide block'" :title="row.hidden ? 'Show block' : 'Hide block'" @click="emit('toggle', row.id)">
          <AdminIcon :name="row.hidden ? 'eyeOff' : 'eye'" :size="15" />
        </button>
        <button v-if="!filter" type="button" aria-label="Move block up" title="Move up" :disabled="!row.index" @click="emit('move', row.index, row.index - 1)">
          <AdminIcon name="chevronDown" :size="15" style="transform: rotate(180deg)" />
        </button>
        <button v-if="!filter" type="button" aria-label="Move block down" title="Move down" :disabled="row.index === count - 1" @click="emit('move', row.index, row.index + 1)">
          <AdminIcon name="chevronDown" :size="15" />
        </button>
      </div>
    </div>
    <div v-if="!count" class="studio-empty-list" @dragover.prevent @drop.prevent="emit('drop', 0)">Drop a block here.</div>
  </div>
</template>

<style scoped>
.studio-layers-body { overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
.studio-layers-body > * { flex-shrink: 0; }
.studio-layers-body p { margin: 3px 1px; color: #55675f; font-size: 12px; line-height: 1.5; }
.studio-layers-body button { font-size: 12px; display: flex; align-items: center; font-weight: 600; }
.studio-layers-body button:disabled { opacity: .3; cursor: default; }
.block-actions, .stack-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.block-actions button { flex: 1; justify-content: center; gap: 6px; color: #086142; border-radius: 9px; padding: 10px; border: 1px solid #d1e1d8; }
.block-actions .studio-add { color: white; border-color: #086142; background: #086142; }
.block-actions .studio-add:hover:enabled { background: #074d36; color: white; }
.stack-title { margin-top: 10px; font-size: 13px; }
.stack-title span { padding: 3px 8px; font-size: 11px; color: #086142; background: #e6f5eb; border-radius: 20px; }
.block-search, .block-position, .block-clipboard { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #385a49; }
.block-search, .block-position select { border-radius: 9px; border: 1px solid #cfdfd5; background: #f8fbf9; padding: 0 10px; }
.block-search:focus-within { border-color: #078753; box-shadow: 0 0 0 2px #0787531a; }
.block-search input, .block-position select { min-width: 0; flex: 1; height: 37px; color: #213e31; font: inherit; }
.block-search input { padding: 0; background: transparent; border: 0; }
.block-search input::placeholder { color: #64776e; }
.block-search input:focus-visible { outline: none; }
.block-search input::-webkit-search-cancel-button { display: none; }
.block-search button, .block-clipboard button { justify-content: center; width: 30px; min-height: 32px; border-radius: 7px; }
.block-position { font-weight: 600; }
.block-clipboard { padding: 9px 6px 9px 12px; background: #ecf8ef; border-radius: 10px; color: #08553a; font-weight: 650; }
.block-clipboard span { margin-right: auto; }
.block-clipboard small { display: block; font-size: 11px; font-weight: 500; }
.block-clipboard .paste { padding: 0 10px; width: auto; color: #086142; background: white; border: 1px solid #b7d6c1; }
.layer-name, .layer-name > * { display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.layer-name small { color: #52675e; font-size: 11px; }
.studio-library { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.studio-layer-row { position: relative; display: flex; align-items: center; padding: 4px; border-radius: 10px; border: 1px solid #e1e8e3; }
.studio-layer-row:hover { border-color: #6bb68e; background: #f7fcf9; }
.studio-layer-row.is-dragging { opacity: .46; }
.studio-layer-row.is-hidden { background: #f2f5f4; }
.studio-layer-row.is-selected { border-color: #078753; background: #ecf8ef; }
.studio-layer-row small { display: block; font-weight: 500; }
.studio-layer-select { flex: 1; min-width: 0; gap: 7px; text-align: left; line-height: 1.3; padding: 4px 2px; color: #243f33; }
.studio-layer-select > svg { color: #73857a; flex-shrink: 0; }
.studio-layer-row[draggable=true] .studio-layer-select { cursor: grab; }
.studio-thumbnail { width: 42px; height: 36px; flex-shrink: 0; display: grid; place-items: center; background: #eff6f1; color: #307050; border-radius: 6px; overflow: hidden; }
.studio-thumbnail img { width: 100%; height: 36px; object-fit: cover; pointer-events: none; }
.studio-layer-actions { display: flex; }
.studio-layer-actions button { justify-content: center; width: 27px; height: 34px; color: #4f695c; border-radius: 6px; }
.studio-layer-actions button:hover:enabled { background: #d8efe1; }
@media (pointer: coarse) {
  .studio-layer-actions button { width: 34px; height: 40px; }
  .studio-layer-row:has(.studio-layer-actions button:nth-child(4)) .studio-thumbnail { width: 32px; height: 32px; }
  .studio-layer-row:has(.studio-layer-actions button:nth-child(4)) .studio-layer-select { gap: 4px; }
}
@media (max-width: 800px) {
  .block-search input, .block-position select { font-size: 16px; }
}
.drop-before::before,.drop-after::after { content: ''; position: absolute; left: 0; right: 0; height: 3px; background: #078752; border-radius: 4px; top: -6px; }
.drop-after::after { top: auto; bottom: -6px; }
.studio-empty-list { border: 1px dashed #749784; border-radius: 10px; padding: 18px; font-size: 13px; text-align: center; }
</style>
