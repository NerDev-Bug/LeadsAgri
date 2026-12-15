<script setup lang="ts">
import type { StudioTheme } from '~/data/content'
import type { StudioLayer } from '~/types/admin'
import { shapeColor, shapeKinds, type ShapeKind, type StudioShape } from '~/utils/studioShapes'

const props = defineProps<{
  rows: StudioLayer[]
  shapes: StudioShape[]
  theme: StudioTheme
  selected?: StudioShape
}>()
const section = defineModel<string>('section', { required: true })
const emit = defineEmits<{
  close: []
  add: [kind: ShapeKind]
  select: [id: string]
  change: [patch: Partial<StudioShape>]
  drag: [kind?: ShapeKind]
  order: [front: boolean]
}>()
const visible = computed(() => props.rows.filter(row => !row.hidden && row.index >= 0))
const stack = computed(() => props.shapes.filter(s => s.blockId === (props.selected?.blockId || section.value)).reverse())
const colors = computed(() => [...new Set([props.theme.primary, props.theme.deep, props.theme.accent, props.theme.soft, '#ffffff', '#222c25'])])
function drag(event: DragEvent, kind: ShapeKind) {
  if (!event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('text/plain', kind)
  emit('drag', kind)
}
const borders = [[0, 'None'], [2, 'Thin'], [4, 'Medium'], [8, 'Thick']] as const
const noFill = computed(() => props.selected?.color === 'none' && !props.selected.image)
const customColor = computed(() => {
  const shape = props.selected
  if (shape && !shape.image && !noFill.value && !colors.value.includes(shape.color)) return shape.color
})
const activePoint = computed(() => {
  const shape = props.selected
  if (shape && [0, .5, 1].includes(shape.x) && [0, .5, 1].includes(shape.y)) return shape.x * 2 + shape.y * 6
})

function fill(color: string) {
  emit('change', { color, image: undefined })
}
</script>

<template>
  <aside class="studio-layers-drawer shape-drawer" :class="{ styling: selected }" :aria-label="selected ? 'Shape style' : 'Shapes'">
    <div class="studio-layers-head">
      <div>
        <h2>{{ selected ? 'Shape style' : 'Shapes' }}</h2>
        <span>{{ selected ? rows.find(row => row.id === selected?.blockId)?.label : 'Drag to the page or select a shape.' }}</span>
      </div>
      <button type="button" aria-label="Close shape tools" @click="emit('close')"><AdminIcon name="close" :size="17" /></button>
    </div>
    <div class="shape-body">
      <template v-if="selected">
        <section>
          <h3>Fill <span v-if="noFill" class="value">No fill</span></h3>
          <div class="swatches" role="group" aria-label="Fill color">
            <button type="button" class="studio-no-fill" aria-label="No fill" title="No fill" :aria-pressed="noFill" @click="fill('none')" />
            <button v-for="color in colors" :key="color" type="button" :style="{ backgroundColor: color }"
              :aria-label="'Fill ' + color" :aria-pressed="selected.color === color && !selected.image"
              @click="fill(color)" />
            <label class="custom" title="Custom fill" :class="{ chosen: customColor }"
              :style="{ backgroundColor: customColor }">
              <AdminIcon name="plus" :size="16" />
              <input type="color" aria-label="Custom fill" :value="selected.color === 'none' ? theme.primary : selected.color" @input="fill(($event.target as HTMLInputElement).value)">
            </label>
          </div>
          <p v-if="noFill && !selected.outline && !selected.text">Only you can see the dashed line. Add a border or text for visitors.</p>
          <label>Opacity <span class="value">{{ selected.opacity }}%</span>
            <input type="range" min="0" max="100" :value="selected.opacity" @input="emit('change', { opacity: +($event.target as HTMLInputElement).value })">
          </label>
        </section>
        <section>
          <h3>Border</h3>
          <div class="row borders" role="group" aria-label="Border width">
            <button v-for="[size, label] in borders" :key="size" type="button" :aria-label="label"
              :aria-pressed="(selected.outline || 0) === size" @click="emit('change', { outline: size, outlineColor: selected.outlineColor || theme.primary })">
              <i v-if="size" :style="{ height: size + 'px' }" /><span v-else>None</span>
            </button>
            <input v-if="selected.outline" type="color" aria-label="Border color" :value="selected.outlineColor || theme.primary"
              @input="emit('change', { outlineColor: ($event.target as HTMLInputElement).value })">
          </div>
        </section>
        <section>
          <h3>Text</h3>
          <div class="row">
            <input type="text" aria-label="Shape text" maxlength="40" placeholder="Add a short label" :value="selected.text"
              @input="emit('change', { text: ($event.target as HTMLInputElement).value })">
            <input type="color" aria-label="Text color" :value="selected.ink || '#ffffff'" @input="emit('change', { ink: ($event.target as HTMLInputElement).value })">
          </div>
        </section>
        <section>
          <h3>Position</h3>
          <select aria-label="Move to section" :value="selected.blockId" @change="emit('change', { blockId: ($event.target as HTMLSelectElement).value })">
            <option v-for="row in visible" :key="row.id" :value="row.id">{{ row.label }}</option>
          </select>
          <div class="row">
            <AdminStudioPointGrid label="Place shape" :active="activePoint"
              @select="emit('change', { x: $event % 3 / 2, y: Math.floor($event / 3) / 2 })" />
            <div class="size">
              <label>Size
                <input type="range" min="24" max="700" :value="selected.width"
                  @input="emit('change', { width: +($event.target as HTMLInputElement).value, height: selected.height * +($event.target as HTMLInputElement).value / selected.width })">
              </label>
              <label>Rotation <span class="value">{{ Math.round(selected.angle) }}°</span>
                <input type="range" min="-180" max="180" :value="selected.angle" @input="emit('change', { angle: +($event.target as HTMLInputElement).value })">
              </label>
            </div>
          </div>
          <div v-if="stack.length > 1" class="row">
            <button type="button" :disabled="stack[0]?.id === selected.id" @click="emit('order', true)">Bring to front</button>
            <button type="button" :disabled="stack.at(-1)?.id === selected.id" @click="emit('order', false)">Send to back</button>
          </div>
        </section>
        <section>
          <AdminImageField label="Image fill" :model-value="selected.image" @update:model-value="emit('change', { image: $event })" />
        </section>
      </template>
      <label v-else-if="visible.length">Add to
        <select v-model="section">
          <option v-for="row in visible" :key="row.id" :value="row.id">{{ row.label }}</option>
        </select>
      </label>
      <p v-else>Add a section to this page first.</p>
      <section v-if="visible.length">
        <h3 v-if="selected">Change shape</h3>
        <div class="shape-grid">
          <button v-for="kind in shapeKinds" :key="kind" type="button" :disabled="!selected && !section"
            :aria-label="(selected ? 'Use ' : 'Add ') + kind" :aria-pressed="selected ? kind === selected.kind : undefined"
            :draggable="!selected" @dragstart="drag($event, kind)" @dragend="emit('drag')"
            @click="selected ? emit('change', { kind }) : emit('add', kind)">
            <StudioShapeArt :kind="kind" :color="shapeColor(kind, theme)" />
            {{ kind }}
          </button>
        </div>
      </section>
      <section v-if="!selected && stack.length">
        <h3>Shapes in this section</h3>
        <button v-for="shape in stack" :key="shape.id" type="button" class="layer" @click="emit('select', shape.id)">
          <i v-if="shape.color === 'none' && !shape.image && !shape.outline" class="studio-no-fill" />
          <StudioShapeArt v-else :kind="shape.kind" :color="shape.color" :image="shape.image"
            :outline="shape.outline" :outline-color="shape.outlineColor" />
          <span>{{ shape.text || shape.kind }}</span><AdminIcon name="chevronRight" :size="15" />
        </button>
      </section>
    </div>
  </aside>
</template>

<style scoped>
.shape-body { overflow-y: auto; padding: 16px; color: var(--ag-deep); font-size: 13px; }
section + section { border-top: 1px solid var(--ag-line); margin-top: 16px; padding-top: 15px; }
section, label { display: block; }
h3, label { font-weight: 650; font-size: 13px; margin: 0 0 9px; color: var(--ag-deep); }
select, input[type=text] { width: 100%; border: 1px solid var(--ag-line); border-radius: 9px; padding: 9px; background: white; font: inherit; color: var(--ag-body); min-width: 0; }
select { margin: 6px 0; }
.shape-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 8px; }
.shape-grid button, .layer, .row button { background: #f5f8f5; border: 1px solid #e5ede6; color: var(--ag-deep); border-radius: 11px; font-size: 12px; font-weight: 600; }
.shape-grid button { display: grid; place-items: center; padding: 12px 0 8px; gap: 7px; text-transform: capitalize; }
.shape-grid button[draggable=true] { cursor: grab; }
.shape-grid svg { width: 40px; height: 40px; pointer-events: none; }
.shape-grid button:hover, .shape-grid button[aria-pressed=true], .layer:hover, .row button:enabled:hover { background: var(--ag-soft); border-color: var(--ag-green); }
.layer, .row, .swatches { display: flex; align-items: center; gap: 9px; }
.layer { width: 100%; margin-top: 6px; padding: 10px; text-transform: capitalize; }
.layer span { margin-right: auto; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.layer svg:first-child, .layer .studio-no-fill { width: 24px; height: 24px; }
.swatches { justify-content: space-between; margin: 12px 0; gap: 3px; }
.swatches button, .custom { width: 30px; height: 30px; border-radius: 50%; border: 1px solid #17362829; }
.swatches button[aria-pressed=true], .custom.chosen { outline: 2px solid var(--ag-green); outline-offset: 2px; }
.custom { display: grid; place-items: center; position: relative; margin: 0; }
.custom input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
.custom:focus-within { outline: 2px solid var(--ag-green); }
input[type=range] { display: block; width: 100%; margin: 6px 0; accent-color: var(--ag-green); }
input[type=color] { cursor: pointer; }
.row input[type=color] { flex: none; width: 34px; height: 34px; border-radius: 9px; border: 1px solid var(--ag-line); background: white; padding: 4px; }
.row input[type=color]::-webkit-color-swatch-wrapper { padding: 0; }
.row input[type=color]::-webkit-color-swatch { border: 1px solid #17362829; border-radius: 5px; }
.value { float: right; font-weight: 500; color: var(--ag-body); }
.row { gap: 12px; }
.row button { flex: 1; padding: 10px 4px; }
button:disabled { opacity: .45; }
.shape-body p { color: var(--ag-body); font-size: 12px; margin: 0 0 10px; line-height: 1.5; }
.borders { gap: 5px; }
.borders button { min-height: 34px; padding: 4px; }
.borders button[aria-pressed=true] { border-color: var(--ag-green); background: var(--ag-soft); }
.borders i { display: block; background: var(--ag-deep); width: 75%; border-radius: 4px; margin: auto; }
.size { flex: 1; min-width: 0; }
@media (min-width: 801px) {
  .studio-layers-drawer.shape-drawer { position: static; box-shadow: none; }
}
@media (max-width: 800px) and (min-height: 560px) {
  .studio-layers-drawer.shape-drawer { position: static; width: 100%; height: 55%; border-top: 1px solid var(--ag-line); }
  /* Keep room above the controls for the site header and the rotation grip. */
  .studio-layers-drawer.styling { height: clamp(150px, 100% - 382px, 46%); }
  .studio-layers-head { padding: 5px 14px; }
  .shape-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .shape-body { padding: 12px; }
  .shape-grid { grid-template-columns: repeat(4,minmax(0,1fr)); }
  .shape-grid svg { width: 30px; height: 30px; }
  .shape-grid button { font-size: 11px; gap: 4px; padding: 8px 0; }
}
</style>
