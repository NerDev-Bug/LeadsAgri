<script setup lang="ts">
import type { StudioAdvanced, StudioTheme } from '~/data/content'
import { frames, validFrame } from '~/utils/studioAdvanced'
import { playStudioMotion, stopStudioMotion } from '~/utils/studioMotion'
import { studioSelector } from '~/utils/studioStyles'
import { checkStudioCode, studioCodeProperties } from '~/utils/studioCode'

const props = defineProps<{
  settings?: StudioAdvanced
  theme: StudioTheme
  label: string
  frame: HTMLIFrameElement
  targetKey: string
  image: boolean
  text: boolean
}>()
const emit = defineEmits<{
  change: [patch: StudioAdvanced]
  reset: []
  back: []
  close: []
  drag: [shape?: StudioAdvanced['shape']]
}>()

const tabs = [
  ['effects', 'Effects', 'sparkle'], ['shapes', 'Shapes', 'frames'],
  ['motion', 'Motion', 'motion'], ['code', 'Code', 'code'],
] as const
const tab = ref<typeof tabs[number][0]>('effects')
const state = computed<StudioAdvanced>(() => props.settings || {})
const root = ref<HTMLElement | null>(null)
const target = () => {
  const selector = studioSelector(props.targetKey)
  return selector && props.frame.contentDocument?.querySelector<HTMLElement>(selector)
}
const photo = computed(() => {
  const item = target()
  return item && props.image ? (item as HTMLImageElement).currentSrc || item.getAttribute('src') : ''
})
const sliders = [
  ['opacity', 'Opacity', 100, 100], ['brightness', 'Brightness', 200, 100],
  ['contrast', 'Contrast', 200, 100], ['saturation', 'Color intensity', 200, 100],
  ['blur', 'Blur', 12, 0],
] as const
const looks = [
  ['Original', 'none', 100, 100, 100],
  ['Vivid', 'saturate(1.5) contrast(1.1)', 105, 110, 150],
  ['Soft', 'contrast(.85) saturate(.75)', 108, 85, 75],
  ['Mono', 'grayscale(1)', 100, 100, 0],
] as const
const shadows = [['', 'None'], ['soft', 'Soft'], ['lift', 'Lift'], ['glow', 'Glow']] as const
const shapes = Object.keys(frames) as (keyof typeof frames)[]
const fills = [
  ['primary', 'Main', 'primary'], ['deep', 'Deep', 'deep'],
  ['soft', 'Mint', 'soft'], ['paper', 'Page', 'pageBackground'],
] as const
const positions = ['Top left', 'Top', 'Top right', 'Left', 'Center', 'Right', 'Bottom left', 'Bottom', 'Bottom right']
const entrances = [['', 'None', '—'], ['fade', 'Fade', '◐'], ['rise', 'Rise', '↑'], ['slide', 'Slide', '→'], ['zoom', 'Zoom', '⤢'], ['pop', 'Pop', '✧']] as const
const hovers = [['', 'None'], ['lift', 'Lift'], ['grow', 'Grow'], ['tilt', 'Tilt']] as const
const speeds = [['slow', 'Slow'], ['normal', 'Normal'], ['quick', 'Quick']] as const
const reduced = ref(false)
const media = window.matchMedia('(prefers-reduced-motion: reduce)')
const code = ref(state.value.code || '')
const checked = computed(() => checkStudioCode(code.value))
const codeChanged = computed(() => code.value.trim() !== (state.value.code || ''))
const examples = [
  ['Green border', 'border: 2px solid #08733e;'],
  ['Soft corners', 'border-radius: 16px;'],
  ['Dark text', 'color: #004c33;'],
  ['Capitals', 'text-transform: uppercase;'],
] as const

function addExample(line: string) {
  const prior = code.value.trim()
  code.value = prior ? prior + (prior.endsWith(';') ? '\n' : ';\n') + line : line
}
function setLook(brightness: number, contrast: number, saturation: number) {
  emit('change', { brightness, contrast, saturation, blur: 0 })
}
function frameDrag(event: DragEvent, shape: keyof typeof frames) {
  if (!event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('text/plain', shape)
  emit('drag', shape)
}
function sample(kind: 'entrance' | 'hover', patch: StudioAdvanced = {}) {
  const next = { ...state.value, ...patch }
  if (Object.keys(patch).length) emit('change', patch)
  const item = target()
  if (item) playStudioMotion(item, next, kind)
}
function reset() {
  const item = target()
  if (item) stopStudioMotion(item)
  code.value = ''
  emit('reset')
}
function motionPreference() {
  reduced.value = media.matches
  const item = target()
  if (item && media.matches) stopStudioMotion(item)
}
watch(() => state.value.code, value => { code.value = value || '' })
onMounted(() => {
  motionPreference()
  media.addEventListener('change', motionPreference)
  root.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
  media.removeEventListener('change', motionPreference)
  const item = target()
  if (item) stopStudioMotion(item)
  emit('drag')
})
</script>

<template>
  <aside ref="root" class="studio-toolkit studio-advanced" aria-label="Advance options" tabindex="-1">
    <div class="studio-toolkit-head">
      <button class="icon-button" type="button" aria-label="Back to tools" @click="emit('back')"><AdminIcon name="arrowLeft" :size="17" /></button>
      <div class="studio-toolkit-heading">
        <strong>Advance options</strong>
        <small>{{ label }}</small>
      </div>
      <button class="icon-button" type="button" aria-label="Close panel" @click="emit('close')"><AdminIcon name="close" :size="16" /></button>
    </div>
    <div class="modes" role="group" aria-label="Advance tools">
      <button v-for="[id, name, icon] in tabs" :key="id" type="button" :aria-pressed="tab === id" @click="tab = id">
        <AdminIcon :name="icon" :size="18" />{{ name }}
      </button>
    </div>

    <div :key="tab" class="options-body">
      <template v-if="tab === 'effects'">
        <section>
          <h3>Color effects</h3>
          <div class="choices">
            <button
              v-for="[name, filter, brightness, contrast, saturation] in looks" :key="name" type="button"
              :aria-pressed="(state.brightness ?? 100) === brightness && (state.contrast ?? 100) === contrast && (state.saturation ?? 100) === saturation && !state.blur"
              @click="setLook(brightness, contrast, saturation)"
            >
              <i class="landscape" :style="{ filter }"><img v-if="photo" :src="photo" alt=""></i>
              {{ name }}
            </button>
          </div>
        </section>
        <section class="sliders">
          <label v-for="[field, name, max, initial] in sliders" :key="field">
            <span>{{ name }}</span>
            <input type="range" :aria-label="name" min="0" :max="max" :value="state[field] ?? initial"
              @input="emit('change', { [field]: Number(($event.target as HTMLInputElement).value) })">
            <output>{{ state[field] ?? initial }}{{ field === 'blur' ? '' : '%' }}</output>
          </label>
        </section>
        <section>
          <h3>Shadow</h3>
          <div class="choices" role="group" aria-label="Shadow">
            <button v-for="[id, name] in shadows" :key="id" type="button" :aria-pressed="(state.shadow || '') === id" @click="emit('change', { shadow: id || undefined })">
              <i class="shadow-sample" :class="id" />{{ name }}
            </button>
          </div>
        </section>
      </template>

      <template v-else-if="tab === 'shapes'">
        <section v-if="!image && !text" class="hint">
          <AdminIcon name="frames" :size="24" />
          <p>Select an image or text on the page. Open Advance options to fit it inside a shape.</p>
        </section>
        <template v-else>
          <section>
            <h3>{{ image ? 'Image frame' : 'Text frame' }}</h3>
            <p>Select a shape or drag it to the page.</p>
            <div class="choices shapes" :class="{ 'text-frames': !image }">
              <button type="button" :aria-pressed="!state.shape" @click="emit('change', { shape: undefined })">
                <i class="no-frame" />None
              </button>
              <button v-for="shape in shapes.filter(item => validFrame(item, image))" :key="shape"
                type="button" :aria-pressed="state.shape === shape" draggable="true"
                @dragstart="frameDrag($event, shape)" @dragend="emit('drag')" @click="emit('change', { shape })">
                <i class="frame-sample" :class="shape" :style="{ clipPath: frames[shape] }">
                  <img v-if="photo" :src="photo" alt="" draggable="false">
                  <span v-else>Aa</span>
                </i>
                {{ shape }}
              </button>
            </div>
          </section>
          <section v-if="state.shape && image">
            <h3>Image fit</h3>
            <div class="choices">
              <button type="button" :aria-pressed="state.fit !== 'contain'" @click="emit('change', { fit: 'cover' })">Fill frame</button>
              <button type="button" :aria-pressed="state.fit === 'contain'" @click="emit('change', { fit: 'contain' })">Fit image</button>
            </div>
            <div class="focus-row">
              <div><h3>Focus point</h3><p>Select the area to keep in view.</p></div>
              <div class="points" role="group" aria-label="Focus point">
                <button v-for="(name, index) in positions" :key="name" :aria-label="name"
                  :aria-pressed="(state.focalPoint ?? 4) === index" type="button" @click="emit('change', { focalPoint: index })"><i /></button>
              </div>
            </div>
          </section>
          <section v-if="state.shape && (!image || state.fit === 'contain')">
            <h3>Frame color</h3>
            <div class="choices">
              <button v-for="[key, name, color] in fills" :key="key" type="button"
                :aria-pressed="(state.fill || 'primary') === key" @click="emit('change', { fill: key })">
                <i class="swatch" :style="{ backgroundColor: theme[color] }" />{{ name }}
              </button>
            </div>
          </section>
        </template>
      </template>

      <template v-else-if="tab === 'motion'">
        <p v-if="reduced" role="status" class="hint">Your device limits motion. You can save an animation, but it will not play on this device.</p>
        <section>
          <h3>Entrance animation</h3>
          <p>Play when the selection comes into view.</p>
          <div class="choices animations">
            <button v-for="[id, name, sign] in entrances" :key="id" type="button"
              :aria-pressed="(state.entrance || '') === id" @click="sample('entrance', { entrance: id || undefined })">
              <i aria-hidden="true">{{ sign }}</i>{{ name }}
            </button>
          </div>
          <label v-if="state.entrance" class="repeat">
            <input type="checkbox" :checked="state.repeat" @change="emit('change', { repeat: !state.repeat })">
            Play each time it comes into view
          </label>
        </section>
        <section>
          <h3>On hover or focus</h3>
          <div class="choices">
            <button v-for="[id, name] in hovers" :key="id" type="button" :aria-pressed="(state.hover || '') === id" @click="sample('hover', { hover: id || undefined })">
              {{ name }}
            </button>
          </div>
        </section>
        <section v-if="state.hover || state.entrance">
          <h3>Speed</h3>
          <div class="choices">
            <button v-for="[id, name] in speeds" :key="id" type="button" :aria-pressed="(state.speed || 'normal') === id" @click="sample(state.entrance ? 'entrance' : 'hover', { speed: id })">
              {{ name }}
            </button>
          </div>
          <button class="action" type="button" :disabled="reduced" @click="sample(state.entrance ? 'entrance' : 'hover')">
            <AdminIcon name="play" :size="15" />Replay animation
          </button>
        </section>
      </template>

      <template v-else>
        <section>
          <h3>Custom CSS</h3>
          <p>Apply styles to this selection only. Select an example or enter a style.</p>
          <div class="examples">
            <button v-for="[name, line] in examples" :key="name" type="button" @click="addExample(line)">
              <AdminIcon name="plus" :size="12" />{{ name }}
            </button>
          </div>
          <textarea v-model="code" aria-label="CSS declarations" placeholder="color: #004c33;" spellcheck="false" maxlength="1500" />
          <p v-if="checked.error" role="alert" class="error">{{ checked.error }}</p>
          <p v-else-if="codeChanged" role="status">Select Apply code to add this change to the draft.</p>
          <p v-else-if="state.code" role="status">Code applied to this selection.</p>
          <button class="action" type="button" :disabled="!!checked.error || !codeChanged" @click="emit('change', { code: code.trim() })">
            <AdminIcon name="code" :size="16" />Apply code
          </button>
          <button class="plain" v-if="code || state.code" type="button" @click="code = ''; emit('change', { code: undefined })">Clear code</button>
        </section>
        <section>
          <h3>Supported properties</h3>
          <p class="properties">{{ studioCodeProperties.join(', ') }}</p>
          <p>Use hex colors. Leave out selectors, scripts, and links.</p>
        </section>
      </template>
    </div>
    <footer>
      <button class="plain" type="button" :disabled="!settings && !code" @click="reset">
        <AdminIcon name="refresh" :size="14" />Reset advance options
      </button>
    </footer>
  </aside>
</template>

<style scoped>
.studio-advanced { color: var(--ag-ink); font-size: 13px; }
.icon-button, .action, .plain, .examples button { display: flex; justify-content: center; align-items: center; gap: 6px; font-weight: 600; }
.icon-button { width: 32px; height: 32px; color: var(--ag-deep); background: white; border: 1px solid var(--ag-line); border-radius: 9px; }
.modes { flex: none; display: grid; grid-template-columns: repeat(4, 1fr); padding: 6px 9px; gap: 3px; border-bottom: 1px solid var(--ag-line); }
.modes button { display: grid; gap: 4px; justify-items: center; padding: 8px 2px; color: var(--ag-body); border-radius: 9px; font-size: 12px; font-weight: 600; }
.modes button[aria-pressed=true] { background: var(--ag-soft); color: var(--ag-deep); box-shadow: inset 0 -2px var(--ag-green); }
.options-body { flex: 1; overflow: auto; overscroll-behavior: contain; min-height: 0; padding: 16px; }
section + section, .hint + section { margin-top: 18px; }
h3 { font-size: 13px; font-weight: 700; margin: 0; color: var(--ag-ink); }
p { margin: 5px 0 0; font-size: 12px; line-height: 1.48; color: var(--ag-body); }
.choices { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: 6px; margin-top: 10px; }
.choices button {
  display: grid; align-content: center; justify-items: center; gap: 7px; min-height: 35px; min-width: 0;
  padding: 8px 1px; border: 1px solid var(--ag-line); border-radius: 10px;
  color: var(--ag-body); font-weight: 550; font-size: 12px;
}
.choices button[aria-pressed=true], .points button[aria-pressed=true] {
  color: var(--ag-deep); background: var(--ag-soft); border-color: var(--ag-green); box-shadow: inset 0 0 0 1px var(--ag-green);
}
.choices i { display: grid; place-items: center; font-style: normal; overflow: hidden; }
.landscape {
  width: 78%; height: 35px; border-radius: 6px;
  background: radial-gradient(ellipse 80% 58% at 23% 105%, var(--ag-green) 98%, transparent 100%),
    radial-gradient(ellipse 88% 70% at 95% 105%, var(--ag-lime) 98%, transparent 100%),
    radial-gradient(circle at 30% 28%, #f6c654 9%, transparent 11%), #d4e9eb;
}
.choices img { width: 100%; height: 100%; object-fit: cover; min-height: 0; }
.sliders { display: grid; gap: 8px; }
.sliders label { display: grid; align-items: center; grid-template-columns: 92px minmax(0, 1fr) 38px; gap: 10px; font-size: 12px; font-weight: 550; }
.sliders input { width: 100%; min-width: 0; height: 27px; cursor: pointer; padding: 0; }
input { accent-color: var(--ag-green); }
output { color: var(--ag-green); font-variant-numeric: tabular-nums; text-align: right; }
.shadow-sample { width: 30px; height: 19px; margin: 4px auto; background: white; border-radius: 5px; border: 1px solid var(--ag-line); }
.shadow-sample.soft { box-shadow: 0 3px 5px #00392330; }
.shadow-sample.lift { box-shadow: 0 6px 6px #0039234d; }
.shadow-sample.glow { box-shadow: 0 0 7px var(--ag-lime); }
.shapes, .animations { grid-auto-flow: row; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.shapes button { text-transform: capitalize; grid-template-rows: 44px auto; align-items: center; }
.choices .frame-sample.pill, .text-frames .frame-sample { width: 55px; height: 34px; }
.shapes button[draggable=true] { cursor: grab; }
.frame-sample, .no-frame { width: 44px; height: 44px; }
.frame-sample { background: var(--ag-green); color: white; font-weight: 700; font-size: 17px; }
.no-frame { border: 1px dashed var(--ag-muted); border-radius: 6px; background: linear-gradient(135deg, transparent 48%, var(--ag-muted) 49% 51%, transparent 52%); }
.swatch { width: 30px; height: 23px; border-radius: 6px; border: 1px solid var(--ag-line); }
.focus-row { display: flex; align-items: center; margin-top: 16px; gap: 18px; }
.points { display: grid; flex: none; grid-template-columns: repeat(3,32px); gap: 2px; }
.points button { display: grid; place-items: center; height: 32px; border: 1px solid var(--ag-line); border-radius: 7px; }
.points i { width: 6px; height: 6px; border-radius: 50%; background: var(--ag-green); }
.points button[aria-pressed=true] i { width: 12px; height: 12px; }
.animations i { font: 21px/1.15 system-ui; color: var(--ag-green); }
.repeat { margin-top: 12px; display: flex; gap: 7px; align-items: center; font-size: 12px; }
.repeat input { width: 16px; height: 16px; }
.hint { display: flex; gap: 9px; align-items: center; background: var(--ag-cream); border-radius: 11px; padding: 12px; color: var(--ag-deep); }
.hint p { margin: 0; }
.action, .plain { border-radius: 9px; min-height: 36px; width: 100%; font-size: 12px; }
.action { margin-top: 12px; color: white; background: var(--ag-green); }
.studio-advanced .action:hover:enabled { background: var(--ag-deep); color: white; }
.plain { color: var(--ag-green); }
button:disabled { cursor: default; opacity: .5; }
footer { padding: 5px 12px; border-top: 1px solid var(--ag-line); }
.examples { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0; }
.examples button { font-size: 12px; color: var(--ag-deep); padding: 7px 9px; border-radius: 20px; background: var(--ag-soft); }
textarea { resize: vertical; display: block; width: 100%; min-height: 112px; padding: 12px; background: #0a3226; color: #e3fadd; border: 0; border-radius: 10px; font: 13px/1.55 Consolas, monospace; }
textarea::placeholder { color: #abcebb; }
.error { color: var(--ag-danger); }
.properties { font-family: Consolas, monospace; overflow-wrap: anywhere; }
@media (max-width: 800px) and (min-height: 680px) {
  .studio-toolkit.studio-advanced { height: 52%; }
}
@media (max-width: 800px) {
  .modes { padding: 4px 8px; }
  .modes button { display: flex; align-items: center; justify-content: center; min-height: 34px; font-size: 11px; }
  .options-body { padding: 12px 14px; }
  footer { padding: 1px 10px; }
}
</style>
