<script setup lang="ts">
import type { StudioTheme } from '~/data/content'

const theme = defineModel<StudioTheme>({ required: true })
defineProps<{ canDrag?: boolean }>()
const emit = defineEmits<{
  drag: [event: DragEvent, name: string, values: Partial<StudioTheme>]
  end: []
}>()

const colors = [
  { name: 'Field green', primary: '#08733e', primaryDark: '#07562f', deep: '#004c33', accent: '#79a52e', soft: '#e7f3e2', heading: '#07562f', body: '#17271e', footerBackground: '#02512e' },
  { name: 'River blue', primary: '#106485', primaryDark: '#11425c', deep: '#0c354c', accent: '#0b9086', soft: '#daf3f4', heading: '#123e59', body: '#1f3342', footerBackground: '#103d52' },
  { name: 'Harvest', primary: '#a64517', primaryDark: '#73300f', deep: '#56270e', accent: '#e7a124', soft: '#fff1d9', heading: '#753516', body: '#402f27', footerBackground: '#5e2e1b' },
  { name: 'Orchid', primary: '#71478e', primaryDark: '#502d68', deep: '#3a244f', accent: '#c46688', soft: '#f2eafa', heading: '#4d2c64', body: '#372b3c', footerBackground: '#422451' },
].map(({ name, ...values }) => ({ name, values: { ...values, pageBackground: '#ffffff', headerBackground: '#ffffff' } }))

const fonts = [
  { name: 'Classic', values: { bodyFont: 'Arial, Helvetica, sans-serif', headingFont: '' } },
  { name: 'Book', values: { bodyFont: 'Arial, Helvetica, sans-serif', headingFont: 'Georgia, "Times New Roman", serif' } },
  { name: 'Modern', values: { bodyFont: '"Segoe UI", system-ui, sans-serif', headingFont: '"Trebuchet MS", Arial, sans-serif' } },
]

const fields = [
  ['primary', 'Buttons'], ['primaryDark', 'Button highlight'], ['deep', 'Dark background'], ['accent', 'Accent'],
  ['soft', 'Light background'], ['pageBackground', 'Page'], ['heading', 'Headings'], ['body', 'Main text'],
  ['headerBackground', 'Top bar'], ['footerBackground', 'Bottom bar'],
] as const

function matches(values: Partial<StudioTheme>) {
  return (Object.keys(values) as (keyof StudioTheme)[]).every(key => theme.value[key] === values[key])
}
</script>

<template>
  <div class="studio-styles">
    <h3>Colors</h3>
    <p>{{ canDrag ? 'Select a set of colors. You can also drag it onto the page.' : 'Select a set of colors for all pages.' }}</p>
    <div class="studio-swatches">
      <button
        v-for="{ name, values } in colors"
        :key="name" type="button" :aria-pressed="matches(values)"
        :draggable="canDrag" @dragstart="emit('drag', $event, name, values)" @dragend="emit('end')"
        @click="Object.assign(theme, values)"
      >
        <span class="color-sample" :style="{ background: values.soft, color: values.heading }">
          <b :style="{ fontFamily: theme.headingFont || theme.bodyFont }">Aa</b>
          <span><i v-for="color in [values.deep, values.primary, values.accent]" :key="color" :style="{ background: color }" /></span>
        </span>
        <span>{{ name }} <AdminIcon v-if="matches(values)" name="check" :size="15" /></span>
      </button>
    </div>
    <details>
      <summary>Change one color</summary>
      <label v-for="[key, label] in fields" :key="key" class="studio-color-setting">
        {{ label }} <input v-model="theme[key]" type="color">
      </label>
    </details>
    <h3>Fonts</h3>
    <button
      v-for="{ name, values } in fonts" :key="name" class="studio-font-sample"
      :aria-pressed="matches(values)" type="button" :draggable="canDrag"
      @dragstart="emit('drag', $event, name, values)" @dragend="emit('end')" @click="Object.assign(theme, values)"
    >
      <span :style="{ color: theme.heading, fontFamily: values.headingFont || values.bodyFont }">Aa</span>
      <span :style="{ fontFamily: values.bodyFont }"><b>{{ name }}</b>Grow with LEADS</span>
      <AdminIcon v-if="matches(values)" name="check" :size="17" />
    </button>
    <details>
      <summary>Font settings</summary>
      <AdminTypographyEditor v-model="theme" compact />
    </details>
  </div>
</template>

<style scoped>
.studio-styles { display: grid; gap: 10px; font-size: 13px; }
.studio-styles h3 { font-size: 14px; font-weight: 700; color: #18352c; margin: 0; }
.studio-styles h3:not(:first-child) { margin-top: 8px; }
.studio-styles p { font-size: 12px; color: #55675f; line-height: 1.55; margin: -6px 0 2px; }
.studio-swatches { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.studio-styles button { display: grid; text-align: left; font-size: 12px; color: #243f33; background: white; border-radius: 11px; border: 1px solid #dce4df; padding: 5px; }
.studio-styles button:hover { border-color: #65a18a; }
.studio-styles button[aria-pressed=true] { border-color: #0a794f; box-shadow: 0 0 0 1px #0a794f; color: #076440; }
.studio-swatches button > span { display: flex; align-items: center; justify-content: space-between; padding: 6px 5px 2px; font-weight: 600; }
.studio-swatches button .color-sample { border-radius: 7px; padding: 10px 8px; }
.color-sample b { font-size: 24px; line-height: 1.25; }
.color-sample i { display: inline-block; width: 16px; height: 16px; border: 1.5px solid white; border-radius: 50%; margin-left: -4px; }
.studio-styles button.studio-font-sample { grid-template-columns: 42px 1fr auto; align-items: center; padding: 10px 12px; }
.studio-font-sample span:first-child { font-weight: 700; font-size: 24px; }
.studio-font-sample b { display: block; margin-bottom: 1px; font-size: 13px; }
summary { font-size: 12px; font-weight: 650; color: #276144; cursor: pointer; padding: 8px 0; }
.studio-color-setting { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #ecf0ee; padding: 6px 0; }
input[type=color] { width: 40px; height: 30px; border: 0; cursor: pointer; background: transparent; }
</style>
