<script setup lang="ts">
import { usePageFlow, lineColors } from './flow'
import type { Connection } from './connections'
import { useEditor } from './editor'

const e = useEditor()
const flow = usePageFlow()
const list = useTemplateRef('list')
const rows = computed(() => {
  const links = [
    ...flow.current.targets.map((screen,i) => ({ name:screen.name, href:screen.route, i, screen })),
    ...flow.current.others.map(item => ({ name:item.label, href:item.href, i:-1, screen:undefined, kind:item.kind })),
  ]
  return links.flatMap<(typeof links)[number] & { edit?: Connection }>(link => {
    const edits = flow.bindings(link.href)
    return edits.length ? edits.map(edit => ({ ...link, edit, name:edits.length > 1 ? edit.label : link.name })) :
      [{ ...link, edit:undefined }]
  })
})
watch([() => flow.index, () => flow.current.id], () => {
  list.value?.querySelector('.chosen')?.scrollIntoView({ block:'nearest' })
}, {flush:'post'})
</script>

<template>
  <section class="wb-group routes" aria-label="Page flow">
    <div class="headline">
      <AdminIcon name="flow" :size="15" />Page flow
      <button v-if="e.compare && flow.canAdd" aria-label="Add section link" title="Add a link" @click="flow.connect()"><AdminIcon name="plus" :size="16"/></button>
    </div>
    <div class="summary">{{ flow.current.name }}<span>{{ flow.total }} {{ flow.total === 1 ? 'screen' : 'screens' }}</span></div>
    <div v-if="rows.length" ref="list" class="routes-list" :class="{ expanded: !e.layer && !e.shapes.selected }">
      <div v-for="(row, j) in rows" :key="row.href + j" class="route" :class="{ chosen:flow.index === row.i }">
        <button v-if="row.screen" class="entry" :title="'Open ' + row.href" :aria-label="'Open ' + row.name"
          @click="flow.open(row.screen)">
          <i :style="{ background:lineColors[row.i - flow.first] }">{{ row.i + 1 }}</i>
          <strong>{{ row.name }}<small>{{ row.href }}</small></strong>
        </button>
        <div v-else class="entry" :title="row.href">
          <AdminIcon :name="row.kind === 'External' ? 'external' : 'link'" :size="14" /><strong>{{ row.name }}<small>{{ row.kind }} · {{ row.href }}</small></strong>
        </div>
        <button v-if="row.edit" class="change" :aria-label="'Change link for ' + row.edit.label"
          title="Change destination or drag to a page or section" draggable="true" @dragstart="flow.beginDrag($event,row.edit)"
          @click="flow.connect(row.edit)"><AdminIcon name="link" :size="14" /></button>
        <button v-if="row.edit?.remove" :aria-label="'Unlink ' + row.edit.label" title="Unlink"
          @click="e.command('Unlink ' + row.edit.label, row.edit.remove)"><AdminIcon name="minus" :size="13" /></button>
        <button v-if="row.edit?.original && row.edit.original !== row.href" title="Reset to record" :aria-label="'Reset link for ' + row.edit.label"
          @click="flow.connect(row.edit); flow.apply(row.edit.original)"><AdminIcon name="undo" :size="13" /></button>
      </div>
    </div>
    <p v-else>{{ e.ready ? 'Add a link to connect this section.' : 'Reading links…' }}</p>
    <p v-if="e.graph.current.template">Layout edits apply to all records using this template.</p>
  </section>
</template>

<style scoped>
.routes { gap: 8px; }
.headline,.route,.summary,.entry,.route button,.headline button { display: flex; align-items: center; }
.headline { font-weight: 650; gap: 7px; }
.headline svg,.change { color: var(--active); }
.headline button { margin-left: auto; }
.summary { justify-content: space-between; gap: 5px; font-weight: 550; }
.summary span { flex-shrink: 0; font-weight: 400; color: #63766b; font-size: 11px; }
.routes-list { max-height: 146px; overflow-y: auto; scrollbar-width: thin; }
.routes-list.expanded { max-height: clamp(146px, 35vh, 300px); }
.route { padding: 3px; margin-bottom: 2px; border-radius: 7px; }
.route:hover,.headline button:hover { background: #f1f5f2; }
.chosen,.chosen:hover { color: #075838; background: #e0f1e7; }
.headline button,.route button:not(.entry) { flex: none; justify-content: center; width: 25px; height: 27px; border-radius: 5px; }
.route button:not(.entry):hover { background: #fff; box-shadow: 0 0 0 1px #1e71402e; }
.entry { min-width: 0; flex: 1; text-align: left; gap: 8px; padding: 4px; }
.entry i { min-width: 19px; background: #728077; color: white; border-radius: 5px; padding: 0 3px; font: 600 10px/19px Inter,sans-serif; text-align: center; }
.entry svg { flex: none; }
strong,small { display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
strong { flex: 1; font-weight: 550; }
small,p { font-weight: 400; color: #607168; font-size: 11px; }
.chosen small { color: var(--active); }
</style>
