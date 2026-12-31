<script setup lang="ts">
import { createEditor, editorKey, insertTools } from '~/workbench/editor'
import { createPageFlow, flowKey } from '~/workbench/flow'
import Canvas from '~/workbench/Canvas.vue'
import Navigator from '~/workbench/Navigator.vue'
import Inspector from '~/workbench/Inspector.vue'
import { logo } from '~/data/content'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const CreatePage = defineAsyncComponent(() => import('~/workbench/CreatePage.vue'))
const e = createEditor()
provide(editorKey, e)
const flow = createPageFlow(e)
provide(flowKey, flow)
const pointer = shallowRef<{ x: number, y: number }>()
function trackLink(event: DragEvent) {
  if (flow.drag) pointer.value = { x:event.clientX, y:event.clientY }
}
const { signOut, signingOut } = useAdminSignOut(e)
const search = useTemplateRef('search')
useHead({ title: () => e.graph.current.name + ' · LEADS Agri Studio' })
const otherPages = computed(() => e.graph.pages.filter(p => p.route !== e.address))
function shortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || document.querySelector('dialog[open]')) return
  const mod = event.metaKey || event.ctrlKey
  const key = event.key.toLowerCase()
  if (mod && key === 's') { event.preventDefault(); e.saveDraft(true); return }
  if ((event.target as HTMLElement).closest('input,select,textarea,[contenteditable]')) return
  if (key === 'escape') {
    if (e.preview) e.present()
    else if (e.drawer) e.drawer = null
    else e.clear()
    e.tool = 'select'
    return
  }
  if (e.preview) return
  if (!mod && !event.altKey && !event.shiftKey && !event.isComposing) {
    const tool = insertTools.find(item => item.key.toLowerCase() === key)
    if (tool) {
      event.preventDefault()
      if (!event.repeat) e.requestInsert(tool.type)
      return
    }
  }
  if (mod && (key === 'z' || key === 'y')) e.undo(key === 'y' || event.shiftKey ? 1 : -1)
  else if (e.shapes.selected) return e.shapes.keydown(event)
  else if (mod && key === 'd' && e.canCopy) { e.capture(); e.paste() }
  else if (mod && key === 'c' && e.canCopy && !window.getSelection()?.toString()) e.capture()
  else if (mod && key === 'v' && e.clipboard) e.paste()
  else if (!mod && key === 'h') e.tool = 'hand'
  else if (!mod && key === 'v') e.tool = 'select'
  else if (!mod && key === 'delete' && e.layer?.block && !e.part) e.remove()
  else return
  event.preventDefault()
}
onMounted(() => {
  if (window.innerWidth <= 540) e.devices = 'mobile'
  else if (window.innerWidth <= 900) e.devices = 'tablet'
  e.find = () => search.value?.open()
  window.addEventListener('keydown', shortcut)
})
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <div class="workbench" :inert="signingOut" :class="{ presenting: e.preview, connecting: flow.drag }"
    @dragover="trackLink" @dragend="pointer = undefined; flow.drag = undefined">
    <div class="wb-top">
      <NuxtLink prefetch-on="interaction" class="wb-brand" to="/admin" aria-label="Go to dashboard" title="Dashboard">
        <img :src="logo" alt="LEADS Agri" />
      </NuxtLink>
      <button v-if="!e.preview" aria-label="Open navigator" class="mobile-only wb-icon" @click="e.drawer = 'left'"><AdminIcon name="layers" :size="17"/></button>
      <AdminQuickFind ref="search" :pages="otherPages" @open-page="flow.startPage" />
      <div class="wb-file"><span>Site editor</span><AdminIcon name="chevronRight" :size="13"/><strong>{{ flow.source }}</strong></div>
      <div class="wb-spacer"></div>
      <template v-if="!e.preview">
        <button class="save-note" aria-label="Save draft" @click="e.saveDraft(true)">
          <i :class="{ changed: e.dirty }"></i>{{ e.dirty ? (e.savedInTab ? 'Draft saved' : 'Unsaved') : e.published ? 'Published' : 'Up to date' }}
        </button>
        <button class="wb-icon" aria-label="Undo" :disabled="!e.cursor" title="Undo" @click="e.undo(-1)"><AdminIcon name="undo" :size="16" /></button>
        <button class="wb-icon" aria-label="Redo" :disabled="e.cursor === e.journal.length" title="Redo" @click="e.undo(1)"><AdminIcon name="redo" :size="16" /></button>
        <button aria-label="Open properties" class="mobile-only wb-icon" @click="e.drawer = 'right'"><AdminIcon name="adjust" :size="17" /></button>
      </template>
      <button class="wb-icon play" :aria-label="e.preview ? 'Exit preview' : 'Play site'" :title="e.preview ? 'Exit preview' : 'Play site'" @click="e.present">
        <AdminIcon :name="e.preview ? 'close' : 'play'" :size="16" /><span v-if="e.preview">Exit preview</span>
      </button>
      <button v-if="!e.preview" class="publish" :disabled="!e.dirty || e.loadingCovers || e.saving || !!e.recovery" @click="e.publish">{{ e.saving ? 'Publishing…' : 'Publish' }}</button>
      <AdminProfile @logout="signOut" />
    </div>
    <div class="wb-stage">
      <button v-if="e.drawer && !e.preview" class="mobile-only curtain" aria-label="Dismiss panel" @click="e.drawer = null" />
      <Navigator v-if="!e.preview" :class="{ opened: e.drawer === 'left' }" />
      <Canvas />
      <Inspector v-if="!e.preview" :class="{ opened: e.drawer === 'right' }" />
    </div>
    <svg v-if="flow.drag && pointer" class="link-trace" aria-hidden="true">
      <line :x1="flow.drag.x" :y1="flow.drag.y" :x2="pointer.x" :y2="pointer.y" stroke="#087949" stroke-width="2" stroke-dasharray="4 4"/>
      <circle :cx="pointer.x" :cy="pointer.y" r="4" fill="#087949"/>
    </svg>
    <AdminLinkPicker v-if="flow.pending" :sources="!!flow.pending.screen" :destinations="flow.options" :current="flow.pending.edit?.href || ''"
      :caption="flow.pending.screen ? 'Link to ' + flow.pending.screen.name : flow.pending.edit ? 'Change link · ' + flow.pending.edit.label : 'Add link · ' + flow.current.name"
      :hint="flow.pending.screen ? 'Choose where the link should start. Header and footer links appear on every page.' : flow.pending.edit ? 'Choose a new destination for this link.' : ['header','footer'].includes(flow.pending.id)
        ? 'Add a navigation link on every page.' : e.shapes.selected && !e.shapes.selected.linkTo
          ? 'Link the selected shape.' : 'Add a button to this section. You can move and resize it on the canvas.'"
      :add-label="!flow.pending.edit" @choose="flow.choose" @close="flow.pending = undefined" />
    <CreatePage v-if="e.creating && !e.checking && !e.recovery" />
    <LazyAdminStudioRecovery v-if="e.recovery" :saved-at="e.recovery.savedAt" :changed="e.recovery.baseline !== e.baseline" @restore="e.restore" @discard="e.discardCopy" />
  </div>
</template>

<style src="../../workbench/workbench.css"></style>
