<script setup lang="ts">
import { useEditor } from './editor'
import FlowPanel from './FlowPanel.vue'
import { deviceFrame } from '~/utils/studioDevices'

const Content = defineAsyncComponent(() => import('./Content.vue'))

const e = useEditor()
const tabs = ['Design','Content','Theme'] as const
const colors = ['primary','deep','accent','soft','heading','body','pageBackground'] as const
const fills = [['none','None'],['paper','White'],['tint','Light'],['brand','Brand'],['deep','Dark']] as const
const fonts = ['Arial', 'Georgia', 'Tahoma', 'Verdana', 'Trebuchet MS', 'Times New Roman', 'Segoe UI']
const screen = computed(() => deviceFrame(e.devices))
const shape = computed(() => e.shapes.selected)
const effects = ref(false)
const inspector = useTemplateRef('inspector')
watch(() => [e.key, e.tab, shape.value?.id, e.pageId], () => {
  effects.value = false
  inspector.value?.scrollTo({ top: 0 })
})
function numberValue(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.value || !Number.isFinite(input.valueAsNumber)) return undefined
  return Math.max(Number(input.min), Math.min(input.valueAsNumber, Number(input.max)))
}
function offset(axis: 'x' | 'y', event: Event) {
  const value = (numberValue(event) || 0) / 100
  if (shape.value) e.shapes.change({ [axis]: value })
  else e.change({ offset: { x: 0, y: 0, ...e.style.offset, [axis]: value } })
}
function dimension(axis: 'width' | 'height', event: Event) {
  const value = numberValue(event)
  if (shape.value) e.shapes.change({ [axis]: value || shape.value[axis] })
  else e.change({ [axis]: value })
}
const local = computed(() => e.devices === 'desktop' ? Object.keys(e.style).length : e.saved.devices?.[e.devices])
const title = computed(() => shape.value?.kind || (e.hit?.isImage ? 'Image' : e.hit?.text) || e.layer?.name || e.graph.current.name)
const type = computed(() => shape.value ? 'Shape' : !e.layer ? 'Page' : e.part ? e.layer.name : 'Layer')
</script>

<template>
  <aside class="inspector side" aria-label="Properties">
    <div class="wb-tabs">
      <button v-for="item in tabs" :key="item" :aria-pressed="e.tab === item" @click="e.tab = item">{{ item }}</button>
      <button class="mobile-only" aria-label="Close properties" @click="e.drawer = null"><AdminIcon name="close" :size="15" /></button>
    </div>
    <div ref="inspector" class="property-scroll">
      <div v-if="e.tab === 'Theme'" class="wb-group">
        <LazyAdminStudioTheme v-model="e.site.studio.theme" />
      </div>
      <template v-else>
        <div class="wb-group identity">
          <button v-if="e.layer || shape" class="crumb" @click="e.part && e.layer ? e.select(e.layer.id) : e.clear()">
            <AdminIcon name="chevronLeft" :size="12" />{{ e.part ? e.layer?.name : e.graph.current.name }}
          </button>
          <div class="heading"><AdminIcon :name="shape ? 'frames' : e.layer?.icon || 'layout'" :size="17" /><b>{{ title }}</b><small>{{ type }}</small></div>
          <div v-if="e.layer && e.layer.index >= 0" class="actions">
            <button title="Move up" aria-label="Move up" :disabled="!e.layer.index" @click="e.move(e.layer.index, e.layer.index - 1)"><AdminIcon name="chevronDown" class="reverse" :size="15"/></button>
            <button title="Move down" aria-label="Move down" :disabled="e.layer.index === e.length - 1" @click="e.move(e.layer.index, e.layer.index + 1)"><AdminIcon name="chevronDown" :size="15"/></button>
            <template v-if="e.canCopy">
              <button title="Copy block" @click="e.capture">Copy</button>
              <button title="Duplicate block" aria-label="Duplicate block" @click="e.capture(); e.paste()"><AdminIcon name="copy" :size="14"/></button>
            </template>
            <button v-if="e.layer.block" title="Remove layer" aria-label="Remove layer" @click="e.remove"><AdminIcon name="trash" :size="14"/></button>
          </div>
          <template v-if="e.canCopy && e.layer?.block">
            <button v-if="e.layer.block.sourceId" class="wb-action" @click="delete e.layer.block.sourceId"><AdminIcon name="component" :size="15" />Detach instance</button>
            <template v-else-if="e.layer.block.componentName !== undefined">
              <label>Component name<input v-model="e.layer.block.componentName" class="admin-input" maxlength="64" @blur="e.layer.block.componentName ||= e.layer.name"></label>
              <p>Editing this component updates the content of every linked instance.</p>
            </template>
            <button v-else class="wb-action" @click="e.makeComponent"><AdminIcon name="component" :size="15" />Create component</button>
          </template>
        </div>
        <FlowPanel v-if="e.tab === 'Design'"/>
        <Content v-if="e.tab === 'Content'" :key="e.key + e.pageId" />
        <template v-else-if="!e.layer && !shape">
          <div class="wb-group">
            <h3>Frame</h3>
            <div class="readout"><AdminIcon :name="e.devices" :size="16" />{{ screen.label }}<span>{{ screen.width }} px</span></div>
            <p>{{ e.devices === 'desktop' ? 'Desktop styles apply across screens.' : 'Style changes apply to this screen. Content stays shared.' }}</p>
          </div>
          <div class="wb-group">
            <h3>Page</h3>
            <div class="readout address">{{ e.address }}</div>
            <div class="readout">{{ e.length }} blocks<span>{{ e.page.shapes.length }} shapes</span></div>
            <button v-if="e.page.custom" class="wb-action" @click="e.archivePage">Archive page</button>
          </div>
        </template>
        <template v-else>
          <div class="wb-group">
            <h3>{{ shape ? 'Shared geometry' : screen.label + ' layout' }}<button v-if="!shape && local" @click="e.change()">Reset style</button></h3>
            <div v-if="shape || e.part" class="pair">
              <label v-for="axis in (['x','y'] as const)" :key="axis">{{ axis.toUpperCase() }}
                <input type="number" :aria-label="'Position ' + axis" :min="shape ? 0 : -100" max="100" step="0.1"
                  :value="Math.round(((shape || e.style.offset)?.[axis] || 0) * 1000) / 10" @change="offset(axis, $event)">%
              </label>
            </div>
            <div class="pair">
              <label v-for="axis in (['width','height'] as const)" :key="axis">{{ axis === 'width' ? 'W' : 'H' }}
                <input type="number" :aria-label="axis" :min="shape ? 1 : axis === 'width' ? 15 : 1" :max="shape ? 3000 : axis === 'width' ? 100 : 250"
                  step="0.1" placeholder="Auto" :value="(shape || e.style)[axis]" @change="dimension(axis,$event)">
                {{ shape ? 'px' : axis === 'width' ? '%' : 'rem' }}
              </label>
            </div>
            <template v-if="shape">
              <label>Rotation<input class="admin-input" type="number" min="-360" max="360" :value="shape.angle" @change="e.shapes.change({ angle: numberValue($event) || 0 })"></label>
              <label class="readout">Fill<input type="color" :value="shape.color === 'none' ? '#ffffff' : shape.color" @input="shape.color = ($event.target as HTMLInputElement).value"></label>
              <div class="actions">
                <button :aria-pressed="shape.color === 'none'" @click="e.shapes.change({color:'none',image:undefined})">No fill</button>
                <button v-for="c in (['primary','deep','accent'] as const)" :key="c" @click="shape.color = e.site.studio.theme[c]">{{ c }}</button>
              </div>
              <label>Outline thickness<input type="range" min="0" max="10" :value="shape.outline || 0" @input="shape.outline = ($event.target as HTMLInputElement).valueAsNumber"></label>
              <label v-if="shape.outline" class="readout">Outline color<input type="color" :value="shape.outlineColor || e.site.studio.theme.deep" @input="shape.outlineColor = ($event.target as HTMLInputElement).value"></label>
              <label class="readout">Text color<input type="color" :value="shape.ink || '#ffffff'" @input="shape.ink = ($event.target as HTMLInputElement).value"></label>
              <label>Opacity<input v-model.number="shape.opacity" type="range" min="0" max="100"></label>
              <div class="actions"><button @click="e.shapes.order(true)">Front</button><button @click="e.shapes.order(false)">Back</button><button @click="e.shapes.duplicate">Duplicate</button><button @click="e.shapes.remove">Delete</button></div>
            </template>
            <template v-else>
              <div class="actions"><button v-for="side in (['left','center','right'] as const)" :key="side" :aria-pressed="e.style.align === side" @click="e.change({ align: side })">{{ side }}</button></div>
              <div class="actions"><button v-for="space in (['compact','balanced','open'] as const)" :key="space" :aria-pressed="e.style.spacing === space" @click="e.change({ spacing: space })">{{ space }}</button></div>
              <details><summary>Margins</summary><div class="pair">
                <label v-for="side in (['top','right','bottom','left'] as const)" :key="side">{{ side }}
                  <input type="number" :aria-label="side + ' margin'" :value="e.style.margins?.[side]" min="0" :max="['top','bottom'].includes(side) ? 24 : 40" step="0.1"
                    @change="e.change({ margins: { ...e.style.margins, [side]: numberValue($event) } })">
                  {{ ['top','bottom'].includes(side) ? 'rem' : '%' }}
                </label>
              </div></details>
            </template>
          </div>
          <template v-if="!shape">
            <div v-if="!e.hit?.isImage" class="wb-group">
              <h3>Typography</h3>
              <select class="admin-select" aria-label="Font family" :value="e.style.fontFamily || ''" @change="e.change({ fontFamily: ($event.target as HTMLSelectElement).value || undefined })">
                <option value="">Site font</option><option v-for="font in fonts" :key="font">{{ font }}</option>
              </select>
              <div class="pair">
                <label>Size<input type="number" aria-label="Font size" min="8" max="220" :value="e.style.fontSize ?? e.hit?.textStyle?.fontSize" placeholder="Auto" @change="e.change({ fontSize: numberValue($event) })"></label>
                <label>Weight<input type="number" aria-label="Font weight" min="100" max="900" step="100" :value="e.style.fontWeight ?? e.hit?.textStyle?.fontWeight" placeholder="Auto" @change="e.change({ fontWeight: numberValue($event) })"></label>
                <label>Leading<input type="number" aria-label="Line height" min="0.7" max="4" step="0.05" :value="e.style.lineHeight ?? e.hit?.textStyle?.lineHeight" placeholder="Auto" @change="e.change({ lineHeight: numberValue($event) })"></label>
              </div>
              <label class="readout">Color <span>{{ e.style.color || 'Inherited' }}</span><input type="color" :value="e.style.color || e.site.studio.theme.body" @input="e.change({ color: ($event.target as HTMLInputElement).value })"></label>
              <div class="swatches"><button v-for="c in colors" :key="c" :title="c" :aria-label="'Use ' + c + ' color'" :style="{ background: e.site.studio.theme[c] }" @click="e.change({ color: e.site.studio.theme[c] })"></button></div>
            </div>
            <div class="wb-group">
              <h3>Appearance</h3>
              <div class="actions"><button v-for="[value,label] in fills" :key="value" :aria-pressed="e.style.surface === value" @click="e.change({ surface: value })">{{ label }}</button></div>
              <div class="actions"><button v-for="kind in (['square','soft','round'] as const)" :key="kind" :aria-pressed="e.style.corners === kind" @click="e.change({ corners: kind })">{{ kind }}</button></div>
              <div v-if="e.hit?.isImage" class="actions"><button v-for="crop in (['wide','square','tall'] as const)" :key="crop" :aria-pressed="e.style.crop === crop" @click="e.change({ crop })">{{ crop }}</button></div>
              <button class="wb-action" @click="effects = !effects">Effects and motion<AdminIcon name="chevronDown" :size="15" /></button>
              <LazyAdminStudioAdvance v-if="effects && e.frame" :settings="e.style.advanced" :theme="e.site.studio.theme" :label="title" :frame="e.frame" :target-key="e.key" :image="!!e.hit?.isImage" :text="e.part && !e.hit?.isImage"
                @change="e.change({ advanced: { ...e.style.advanced, ...$event } })" @drag="e.mask = $event" @reset="e.change({ advanced: undefined })" @close="effects = false" @add-shape="e.pane = 'Assets'; e.drawer = 'left'" />
              <div class="actions"><button @click="e.copyStyle">Copy style</button><button :disabled="!e.brush || e.kind !== e.brushKind" @click="e.change(e.brush)">Paste style</button></div>
            </div>
          </template>
        </template>
      </template>
    </div>
  </aside>
</template>

<style scoped>
.inspector { border-left: 1px solid var(--hair); }
.property-scroll { overflow-y: auto; scrollbar-width: thin; min-height: 0; padding-bottom: 20px; }
.heading,.readout,.actions,.crumb,.swatches,.pair label,h3 { display: flex; align-items: center; gap: 7px; }
.heading b { font-size: 13px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; flex: 1; }
.heading small,.crumb,p,.readout span { font-size: 11px; color: #67746e; }
p { line-height: 1.55; margin: 0; }
.readout { min-height: 26px; }
.address { overflow-wrap: anywhere; color: #086540; }
.readout span,.readout input { margin-left: auto; }
.readout input[type=color] { width: 30px; height: 26px; cursor: pointer; }
h3 { font-size: 12px; font-weight: 650; justify-content: space-between; margin: 0; }
h3 button { color: #087649; font-weight: 550; }
.actions { gap: 3px; flex-wrap: wrap; }
.actions button { display: flex; flex: 1; justify-content: center; align-items: center; background: #f1f4f2; font-size: 11px; min-height: 29px; border-radius: 5px; text-transform: capitalize; padding: 3px 5px; }
.actions button:hover,.actions button[aria-pressed=true] { color: #00653a; background: #d9efe0; }
.reverse { transform: rotate(180deg); }
.swatches { gap: 6px; }
.swatches > * { flex: 1; border-radius: 6px; box-shadow: inset 0 0 0 1px #102e251c; height: 26px; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.pair label { min-width: 0; padding: 7px; border-radius: 6px; background: #f2f4f3; font-size: 11px; color: #647069; }
.pair input { width: 100%; min-width: 0; appearance: textfield; color: #25332d; }
.pair input::-webkit-inner-spin-button { appearance: none; }
summary { cursor: pointer; padding: 5px 0; }
</style>
