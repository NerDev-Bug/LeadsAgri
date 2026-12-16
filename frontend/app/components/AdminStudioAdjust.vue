<script setup lang="ts">
import type { StudioAdvanced, StudioElementStyle, StudioTextStyle, StudioTheme } from '~/data/content'

defineProps<{
  settings: StudioElementStyle
  theme: StudioTheme
  textStyle?: StudioTextStyle
  image: boolean
  part: boolean
}>()
const emit = defineEmits<{
  change: [patch: StudioElementStyle]
  reset: []
  advance: []
  frameFill: [fill: StudioAdvanced['fill']]
  step: [direction: number]
}>()
const widths = [[50, 'Half'], [75, 'Wide'], [100, 'Full']] as const
const spacing = [['compact', 'Close'], ['balanced', 'Medium'], ['open', 'Open']] as const
const alignments = [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] as const
const corners = [['square', 'Square'], ['soft', 'Soft'], ['round', 'Round']] as const
const crops = [['wide', 'Landscape'], ['square', 'Square'], ['tall', 'Portrait']] as const
</script>

<template>
  <aside class="studio-adjust" aria-label="Adjust appearance">
    <header>
      <h2>Adjust</h2>
      <button type="button" :disabled="!Object.keys(settings).length" @click="emit('reset')">
        <AdminIcon name="refresh" :size="14" /> Reset style
      </button>
    </header>
    <AdminStudioAdvanceButton :active="!!settings.advanced" @click="emit('advance')" />
    <div class="adjust-options">
      <section v-if="part" class="position">
        <AdminIcon name="move" :size="18" />
        <span>Drag the item to move it.</span>
        <button v-if="settings.offset" type="button" @click="emit('change', { offset: undefined })">Reset position</button>
      </section>
      <AdminTextStyleEditor v-if="textStyle" :model-value="textStyle" @update:model-value="emit('change', $event)" />
      <section>
        <h3>Width</h3>
        <div class="samples">
          <button v-for="[width, label] in widths" :key="label" type="button" :aria-pressed="settings.width === width" @click="emit('change', { width })">
            <i class="sample-width"><b :style="{ width: width + '%' }" /></i>{{ label }}
          </button>
        </div>
      </section>
      <section>
        <h3>Height</h3>
        <div class="steps">
          <button type="button" @click="emit('step', -1)"><AdminIcon name="minus" :size="14" />Shorter</button>
          <button type="button" :aria-pressed="!settings.height" @click="emit('change', { height: undefined })">Auto</button>
          <button type="button" @click="emit('step', 1)"><AdminIcon name="plus" :size="14" />Taller</button>
        </div>
        <p>Drag a corner to change the width and height.</p>
      </section>
      <section>
        <h3>Alignment</h3>
        <div class="samples">
          <button v-for="[align, label] in alignments" :key="align" type="button" :aria-pressed="settings.align === align" @click="emit('change', { align })">
            <i class="sample-align" :style="{ alignItems: align === 'center' ? align : align === 'left' ? 'start' : 'end' }"><b /><b /><b /></i>{{ label }}
          </button>
        </div>
      </section>
      <section v-if="image && !settings.advanced?.shape">
        <h3>Crop</h3>
        <div class="samples" role="group" aria-label="Crop">
          <button v-for="[crop, label] in crops" :key="crop" type="button" :aria-pressed="settings.crop === crop" @click="emit('change', { crop, height: undefined })">
            <i class="sample-crop" :class="crop"><AdminIcon name="image" :size="16" /></i>{{ label }}
          </button>
        </div>
      </section>
      <section v-else-if="!image && !settings.advanced?.shape">
        <h3>Space inside</h3>
        <div class="samples">
          <button v-for="[space, label] in spacing" :key="space" type="button" :aria-pressed="settings.spacing === space" @click="emit('change', { spacing: space })">
            <i class="sample-space" :class="space"><b /></i>{{ label }}
          </button>
        </div>
      </section>
      <section v-if="settings.advanced?.shape && (!image || settings.advanced.fit === 'contain')">
        <h3>Frame color</h3>
        <AdminStudioFill frame :theme="theme" :active="settings.advanced.fill || 'primary'" @fill="emit('frameFill', $event)" />
      </section>
      <section v-else-if="!image">
        <h3>Background</h3>
        <AdminStudioFill :theme="theme" :active="settings.surface" @surface="emit('change', { surface: $event })" />
      </section>
      <section>
        <h3>Corners</h3>
        <div class="samples">
          <button v-for="[shape, label] in corners" :key="shape" type="button" :aria-pressed="settings.corners === shape" @click="emit('change', { corners: shape })">
            <i class="sample-shape" :class="shape" />{{ label }}
          </button>
        </div>
      </section>
    </div>
  </aside>
</template>

<style scoped>
.studio-adjust { background: white; border-right: 1px solid var(--ag-line); }
header { display: flex; align-items: center; justify-content: space-between; padding: 14px 17px; border-bottom: 1px solid var(--ag-line); }
header button { display: flex; gap: 6px; align-items: center; border-radius: 7px; padding: 6px; color: var(--ag-green); font-weight: 600; font-size: 12px; }
header button:disabled { opacity: .5; }
h2 { color: var(--ag-ink); font-size: 17px; font-weight: 700; margin: 0; }
.adjust-options { padding: 16px; display: flex; flex-direction: column; gap: 19px; overflow: auto; }
.adjust-options :deep(h3) { margin: 0 0 8px; font-size: 13px; line-height: 1.4; color: var(--ag-ink); font-weight: 650; }
.position { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--ag-deep); background: var(--ag-soft); border-radius: 10px; padding: 10px; font-size: 13px; }
.position span { flex: 1; }
.position button { color: var(--ag-green); padding: 5px; text-decoration: underline; font-weight: 600; }
.samples button:focus-visible, .steps button:focus-visible { outline: 2px solid var(--ag-green); outline-offset: 2px; }
.samples, .steps { display: flex; gap: 6px; }
.steps button { flex: 1; display: flex; justify-content: center; align-items: center; gap: 5px; font-size: 12px; font-weight: 550; min-height: 36px; border: 1px solid var(--ag-line); border-radius: 9px; color: var(--ag-deep); }
.steps button[aria-pressed=true] { background: var(--ag-soft); color: var(--ag-deep); border-color: var(--ag-green); }
.steps button:disabled { opacity: .5; }
.samples button { display: grid; justify-items: center; flex: 1; gap: 6px; padding: 9px 4px 7px; border: 1px solid var(--ag-line); font-size: 12px; color: var(--ag-body); border-radius: 10px; font-weight: 550; text-transform: capitalize; }
.samples button[aria-pressed=true] { background: var(--ag-soft); border-color: var(--ag-green); box-shadow: inset 0 0 0 1px var(--ag-green); color: var(--ag-green); }
.samples i { width: 42px; height: 23px; display: flex; align-items: center; justify-content: center; border-radius: 4px; background: var(--ag-mint); }
.samples b { display: block; background: var(--ag-green); border-radius: 2px; width: 75%; height: 9px; }
.samples .sample-align { flex-direction: column; gap: 3px; background: transparent; }
.sample-align b { width: 100%; height: 3px; }
.sample-align b:nth-child(2) { width: 62%; }
.sample-align b:last-child { width: 82%; }
.sample-space.compact b { height: 17px; }
.sample-space.open b { height: 4px; }
.samples .sample-shape { background: var(--ag-lime); border-radius: 0; }
.samples .sample-shape.soft { border-radius: 6px; }
.samples .sample-shape.round { border-radius: 18px; }
.samples .sample-crop { border: 1px solid var(--ag-green); color: #146342; }
.samples .sample-crop.square { width: 23px; }
.samples .sample-crop.tall { width: 18px; }
p { color: var(--ag-body); font-size: 12px; line-height: 1.4; margin: 8px 0 0; }
</style>
