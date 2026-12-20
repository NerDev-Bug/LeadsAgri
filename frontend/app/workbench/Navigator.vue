<script setup lang="ts">
import { usePageFlow } from './flow'
import { useEditor } from './editor'
import { siteFocus } from '~/utils/siteFocus'
import { studioDevices } from '~/utils/studioDevices'
import { studioLayouts } from '~/utils/studioLayouts'
import { shapePaths, shapeKinds, type ShapeKind } from '~/utils/studioShapes'

const e = useEditor()
const flow = usePageFlow()
const counts = computed(() => new Map(flow.sections.map(s => [s.id, s.targets.length + s.others.length])))
const tabs = ['Layers', 'Assets', 'History'] as const
const query = ref('')
const expanded = reactive(new Set<string>())
const pageList = ref(true)
const target = ref(-1)
const position = ref('selection')
const at = computed(() => position.value === 'start' ? 0 : position.value === 'end' ? e.length : undefined)
const words = computed(() => query.value.trim().toLowerCase())
function matches(label: string) { return label.toLowerCase().includes(words.value) }
const pages = computed(() => e.graph.pages.filter(p => matches(p.name + ' ' + p.route)))
const layers = computed(() => e.graph.layers.flatMap(node => {
  const children = [...node.children.map(id => ({ key: id, name: e.graph.nodes.get(id)!.name, icon: 'frames' })),
    ...(e.rendered.get(node.id)?.children || [])]
  const all = matches(node.name + ' ' + (node.block?.props.title || ''))
  const found = all ? children : children.filter(item => matches(item.name))
  return all || found.length ? [{ node, children: found }] : []
}))
watch(() => e.pane, () => { query.value = '' })
watch(() => e.key, () => { if (e.part && e.selected) expanded.add(e.selected) })
function start(event: DragEvent, type: string, from?: number) {
  if (!event.dataTransfer) return
  event.dataTransfer.setData('text/plain', type)
  e.drag = { type, from }
}
function addShape(kind: ShapeKind) {
  e.shapes.add(kind, e.layer?.id)
  e.pane = 'Layers'
}
function jump(position: number) {
  const delta = position - e.cursor
  for (let i = 0; i < Math.abs(delta); i++) e.undo(delta < 0 ? -1 : 1)
}
</script>

<template>
  <aside class="wb-nav side" aria-label="Document">
    <div class="wb-tabs">
      <button v-for="tab in tabs" :key="tab" :aria-pressed="e.pane === tab" @click="e.pane = tab">{{ tab }}</button>
      <button class="mobile-only" aria-label="Close navigator" @click="e.drawer = null"><AdminIcon name="close" :size="15" /></button>
    </div>
    <div v-if="e.pane !== 'History'" class="filter">
      <AdminIcon name="search" :size="14" /><input v-model="query" type="search" :placeholder="e.pane === 'Layers' ? 'Search pages and layers' : 'Search assets'" aria-label="Filter document">
    </div>
    <template v-if="e.pane === 'Layers'">
      <div class="wb-label">
        <button @click="pageList = !pageList"><AdminIcon :name="pageList ? 'chevronDown' : 'chevronRight'" :size="13" />Pages</button>
        <button v-if="!siteFocus.enabled" title="New page" aria-label="New page" @click="e.creating = true"><AdminIcon name="plus" :size="16" /></button>
      </div>
      <div v-if="pageList" class="pages scroll">
        <button v-for="page in pages" :key="page.id" class="tree-row" :aria-current="e.pageId === page.key ? 'page' : undefined" :class="{ connectable: flow.drag }" @click="flow.startPage(page.key)"
          @dragover="flow.drag && $event.preventDefault()" @drop="flow.drag && flow.apply(page.route)">
          <AdminIcon :name="page.icon" :size="14" /><span>{{ page.name }}</span>
          <AdminIcon v-if="e.pageId === page.key" name="check" :size="13" />
        </button>
      </div>
      <div class="wb-label separated">Layers <span>{{ e.graph.layers.length }}</span></div>
      <div class="scroll branches" @dragend="e.drag = undefined; target = -1">
        <template v-for="{node,children} in layers" :key="node.id">
          <div class="tree-row branch" :class="{ picked: node.id === e.selected, over: e.drag && target === node.index && node.index >= 0, muted: node.block?.hidden, connectable: flow.drag && flow.anchor(node.id) }"
            :draggable="node.index >= 0" @dragstart="start($event, node.type, node.index)" @dragover.prevent="target = node.index"
            @drop.prevent="flow.drag ? flow.apply(flow.anchor(node.id) || '') : e.drop(node.index >= 0 ? node.index : node.id === 'footer' ? e.length : 0); target = -1">
            <button class="expander" :disabled="!children.length" :aria-label="'Expand ' + node.name" :aria-expanded="expanded.has(node.id)"
              @click="expanded.has(node.id) ? expanded.delete(node.id) : expanded.add(node.id)">
              <AdminIcon v-if="children.length" :name="expanded.has(node.id) ? 'chevronDown' : 'chevronRight'" :size="11" />
            </button>
            <button class="name" @click="e.select(node.id)" @dblclick="e.select(node.id, undefined, true)">
              <AdminIcon :name="node.block?.componentName || node.block?.sourceId ? 'component' : node.icon" :size="14" /><span>{{ node.block?.componentName || node.name }}</span>
            </button>
            <button v-if="counts.get(node.id)" class="flow-count" :aria-label="'Show links from ' + node.name"
              title="View section links" @click="flow.pick(node.id)">
              <AdminIcon name="flow" :size="13" />{{ counts.get(node.id) }}
            </button>
            <button v-if="node.block" :aria-label="(node.block.hidden ? 'Show ' : 'Hide ') + node.name" @click="node.block.hidden = !node.block.hidden">
              <AdminIcon :name="node.block.hidden ? 'eyeOff' : 'eye'" :size="13" />
            </button>
          </div>
          <template v-if="words || expanded.has(node.id)">
            <button v-for="leaf in children" :key="leaf.key" class="tree-row leaf" :class="{ picked: leaf.key === e.key || leaf.key === e.shapes.selected?.id }"
              @click="leaf.icon === 'frames' ? e.shapes.select(leaf.key) : e.post('focus-element', { key: leaf.key })">
              <AdminIcon :name="leaf.icon" :size="13" /><span>{{ leaf.name }}</span>
            </button>
          </template>
        </template>
        <p v-if="!layers.length">No matching layers</p>
      </div>
    </template>
    <div v-else-if="e.pane === 'Assets'" class="scroll assets" @dragend="e.drag = undefined">
      <template v-if="e.components.length">
        <div class="wb-label">Components</div>
        <button v-for="{block} in e.components.filter(c => matches(c.block.componentName || ''))" :key="block.id" class="tree-row" @click="e.instantiate(block.id)">
          <AdminIcon name="component" :size="16" /><span>{{ block.componentName }}</span><AdminIcon name="plus" :size="14" />
        </button>
      </template>
      <div class="wb-label">Insert a layer</div>
      <select v-model="position" class="admin-select" aria-label="Insert position">
        <option value="selection">After selection</option><option value="start">Start of page</option><option value="end">End of page</option>
      </select>
      <label v-if="!siteFocus.enabled" class="insert-size">New screen
        <select v-model="e.insertDevice" class="admin-select" aria-label="New layer screen size">
          <option value="">Current device</option>
          <option v-for="d in studioDevices" :key="d.key" :value="d.key">{{ d.label }} · {{ d.width }} px</option>
        </select>
      </label>
      <button v-for="block in e.palette.filter(b => matches(b.label))" :key="block.type" class="tree-row" draggable="true"
        :title="block.description" @dragstart="start($event, block.type)" @click="e.insert(block.type, at)">
        <AdminIcon :name="block.icon" :size="16" /><span>{{ block.label }}</span><AdminIcon name="plus" :size="14" />
      </button>
      <button v-if="e.clipboard" class="tree-row" @click="e.paste"><AdminIcon name="copy" :size="14" />Paste block</button>
      <div class="wb-label separated">Shapes</div>
      <div class="shape-bank">
        <button v-for="kind in shapeKinds.filter(k => matches(k))" :key="kind" :disabled="!e.ready" :title="kind" :aria-label="'Add ' + kind" @click="addShape(kind)">
          <svg viewBox="0 0 100 100" width="21" height="21"><path :d="shapePaths[kind]" fill="currentColor"/></svg>
        </button>
      </div>
      <div class="wb-label separated">Layouts</div>
      <button v-for="layout in studioLayouts.filter(l => matches(l.title))" :key="layout.id" class="tree-row layout" draggable="true"
        @dragstart="start($event, 'layout-' + layout.id)" @click="e.insert('layout-' + layout.id, at)">
        <img :src="layout.cover" alt=""><span>{{ layout.title }}</span><AdminIcon name="plus" :size="14" />
      </button>
    </div>
    <div v-else class="scroll history">
      <div class="wb-label">This session</div>
      <button class="tree-row" :class="{ picked: !e.cursor }" @click="jump(0)">Starting point</button>
      <button v-for="(step,index) in e.journal" :key="index" class="tree-row" :class="{ picked: index === e.cursor - 1, muted: index >= e.cursor }" @click="jump(index + 1)">
        {{ index + 1 }} <span>{{ step.label }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.wb-nav { border-right: 1px solid var(--hair); }
.filter { display: flex; align-items: center; margin: 10px 12px 2px; background: #f3f5f4; border-radius: 7px; color: #69736d; padding: 0 9px; gap: 8px; }
.filter input { min-width: 0; width: 100%; height: 32px; outline: none; }
.filter:focus-within { box-shadow: 0 0 0 1px #198158; }
.scroll { overflow-y: auto; padding: 0 8px 10px; scrollbar-width: thin; min-height: 0; }
.pages { max-height: 24vh; flex-shrink: 0; }
.branches { flex: 1; }
.separated { border-top: 1px solid var(--hair); }
.tree-row,.name,.expander { display: flex; align-items: center; text-align: left; gap: 9px; }
.tree-row { padding: 0 9px; border-radius: 6px; height: 32px; width: 100%; margin-bottom: 1px; }
.tree-row:hover,.shape-bank button:hover { background: #f2f4f3; }
.tree-row span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tree-row svg { color: #68756e; flex-shrink: 0; }
.tree-row[aria-current],.tree-row.picked { background: #dfefe5; color: #045b3b; font-weight: 600; }
.tree-row.picked svg,.tree-row[aria-current] svg { color: #08764a; }
.branch { padding-left: 1px; gap: 1px; }
.name { flex: 1; min-width: 0; height: 100%; }
.flow-count { display: flex; align-items: center; gap: 3px; margin-right: 4px; padding: 3px 5px; border-radius: 5px; font-size: 11px; color: var(--active); }
.flow-count svg { color: inherit; }
.flow-count:hover { background: #d6ecde; }
.expander { width: 19px; height: 100%; justify-content: center; }
.leaf { padding-left: 40px; height: 28px; color: #58635e; }
.connectable { background: #e4f5ea; outline: 1px dashed #39845d; }
.over { box-shadow: inset 0 2px #057249; }
.muted { opacity: .55; }
.insert-size { display: grid; gap: 4px; margin: 10px 0; color: #50665a; font-size: 11px; }
.assets .tree-row { height: 36px; }
.shape-bank { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.shape-bank button { display: grid; place-items: center; height: 41px; color: #17654b; background: #f7f9f7; border-radius: 5px; }
.assets .wb-label { margin: 7px 0; padding-left: 8px; }
.assets .layout { height: 52px; }
.layout img { width: 48px; height: 36px; object-fit: cover; border-radius: 5px; }
</style>
