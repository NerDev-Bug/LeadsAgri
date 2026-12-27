<script setup lang="ts">
import { studioDevices } from '~/utils/studioDevices'
import { siteFocus } from '~/utils/siteFocus'
import { useEditor } from './editor'
import { studioLayouts } from '~/utils/studioLayouts'

const { request } = defineProps<{ request: { type: string, at: number } }>()
const e = useEditor()
const dialog = useTemplateRef('dialog')
const type = ref(request.type || 'richText')
const position = ref('selection')
const device = ref(e.insertDevice || e.devices)
const textKind = ref<'title' | 'body'>('body')
const body = ref('')
const image = ref('')
const alt = ref('')
const { library, query, filter, refresh, loading, loadError, uploadImage } = useAdminMedia()
const uploading = ref(false)
const uploadError = ref('')
const fileInput = useTemplateRef('fileInput')
async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || uploading.value || loading.value) return
  input.value = ''
  uploading.value = true
  uploadError.value = ''
  try {
    image.value = await uploadImage(file)
    alt.value = file.name.replace(/\.[^.]+$/, '')
    query.value = ''
    filter.value = 'Uploads'
  }
  catch { uploadError.value = 'Upload failed. Choose a JPG, PNG or WebP file up to 5 MB and try again.' }
  finally { uploading.value = false }
}
const savedButtons = computed(() => e.components.filter(item => item.block.type === 'button'))
function insertComponent(id: string) {
  e.instantiate(id)
  e.tool = 'select'
  dialog.value?.close()
}
const actions = [
  { label: 'Find a dealer', to: '/where-to-buy' },
  { label: 'Explore products', to: '/products' },
  { label: 'About us', to: '/about-us' },
]
const label = ref(actions[0]!.label)
const to = ref(actions[0]!.to)
const title = computed(() => {
  if (!request.type) return 'Insert layer'
  if (type.value === 'richText') return 'Insert text'
  if (type.value === 'imageBanner') return 'Media library'
  const block = e.palette.find(item => item.type === type.value)
  const layout = studioLayouts.find(item => 'layout-' + item.id === type.value)
  return 'Insert ' + (block?.label || layout?.title || 'layer')
})
const sizes = ['Auto', 'Small', 'Medium', 'Large', 'Custom']
const preset = ref('Auto')
const width = ref(100)
const height = ref(24)
const origin = shallowRef<{ x: number, y: number, id: number }>()
const left = ref(0)
const top = ref(0)
function choose(name: string) {
  preset.value = name
  const index = sizes.indexOf(name)
  if (index > 0 && index < 4) {
    width.value = [50, 75, 100][index - 1]!
    height.value = index * 12
  }
  left.value = top.value = 0
}
function draw(event: PointerEvent) {
  const pad = event.currentTarget as HTMLElement
  const rect = pad.getBoundingClientRect()
  const x = Math.round(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) * 100)
  const y = Math.round(Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) * 64)
  if (event.type === 'pointerdown' && event.button === 0 && event.isPrimary) {
    pad.setPointerCapture(event.pointerId)
    origin.value = { x, y, id: event.pointerId }
  }
  const start = origin.value
  if (!start || start.id !== event.pointerId) return
  width.value = Math.max(15, Math.abs(x - start.x))
  height.value = Math.max(1, Math.abs(y - start.y))
  left.value = Math.min(x, start.x, 100 - width.value)
  top.value = Math.min(y, start.y, 64 - height.value)
}
const valid = computed(() => {
  switch (type.value) {
    case 'richText': return !!body.value.trim() || (!request.type && preset.value !== 'Auto')
    case 'imageBanner': return !!image.value && !uploading.value
    case 'button': case 'textLink': return !!label.value.trim() && !!to.value
    default: return true
  }
})
function submit() {
  // The draft can accept edits while a resized preview is still syncing.
  if (!valid.value) return
  const fields: Record<string, string> = {}
  if (type.value === 'richText') Object.assign(fields, { title: '', body: '', image: '', [textKind.value]: body.value.trim() })
  if (type.value === 'imageBanner') Object.assign(fields, { image: image.value, alt: alt.value.trim() })
  if (['button','textLink'].includes(type.value)) Object.assign(fields, { ctaLabel: label.value.trim(), ctaTo: to.value })
  const size = preset.value === 'Auto' ? undefined : { width: width.value, height: height.value }
  const at = position.value === 'start' ? 0 : position.value === 'end' ? e.length : request.at
  e.insert(type.value, at, { props: fields, size, device: device.value })
  e.tool = 'select'
  dialog.value?.close()
}
onMounted(() => dialog.value?.showModal())
watch(type, value => { if (value === 'imageBanner') refresh() }, { immediate: true })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="insert-title" @close="e.insertion = undefined">
    <form @submit.prevent="submit" @keydown.stop>
      <header>
        <h2 id="insert-title">{{ title }}</h2>
        <button type="button" aria-label="Close" @click="dialog?.close()"><AdminIcon name="close" :size="16" /></button>
      </header>
      <label v-if="!request.type">Layer type
        <select v-model="type">
          <option v-for="item in e.palette" :key="item.type" :value="item.type">{{ item.label }}</option>
          <option v-for="item in studioLayouts" :key="item.id" :value="'layout-' + item.id">{{ item.title }}</option>
        </select>
      </label>
      <div v-if="!request.type" class="choices">
        <label>Insert position
          <select v-model="position">
            <option value="selection">After selection</option>
            <option value="start">Start of page</option>
            <option value="end">End of page</option>
          </select>
        </label>
        <label v-if="!siteFocus.enabled">Preview screen
          <select v-model="device">
            <option v-for="d in studioDevices" :key="d.key" :value="d.key">{{ d.label }} ? {{ d.width }} px</option>
          </select>
        </label>
      </div>
      <div v-if="type === 'richText'" class="choices">
        <button type="button" :aria-pressed="textKind === 'body'" @click="textKind = 'body'">Paragraph</button>
        <button type="button" :aria-pressed="textKind === 'title'" @click="textKind = 'title'">Heading</button>
      </div>
      <label v-if="type === 'richText'">{{ !request.type && preset !== 'Auto' ? 'Text (optional)' : 'Text' }}
        <textarea v-model="body" autofocus rows="3" placeholder="Write your text here" :required="!!request.type || preset === 'Auto'" />
      </label>
      <template v-if="type === 'imageBanner'">
        <div v-if="!siteFocus.enabled" class="choices">
          <select v-model="filter" aria-label="Image source">
            <option>All images</option><option>Uploads</option><option>Site images</option>
          </select>
          <input ref="fileInput" hidden type="file" accept="image/png,image/jpeg,image/webp" @change="upload">
          <button type="button" :disabled="loading || uploading" @click="fileInput?.click()">{{ uploading ? 'Uploading?' : 'Upload image' }}</button>
        </div>
        <p v-if="uploadError" role="alert">{{ uploadError }}</p>
        <input v-model="query" type="search" @keydown.enter.prevent aria-label="Search media library" placeholder="Search media library">
        <p v-if="loadError">Could not load uploads. <button type="button" @click="refresh()">Retry</button></p>
        <div class="gallery">
          <button v-for="item in library" :key="item.url" type="button" :aria-pressed="image === item.url"
            @click="image = item.url; alt = item.name">
            <img loading="lazy" :src="item.url" alt="">{{ item.name }}
          </button>
        </div>
        <p v-if="!library.length">{{ loading ? 'Loading images…' : 'No matching images' }}</p>
        <div v-if="image" class="selection">
          <img :src="image" alt="">
          <label>Alternative text<input v-model="alt"></label>
        </div>
      </template>
      <template v-if="type === 'button' || type === 'textLink'">
        <div class="choices">
          <button v-for="item in actions" :key="item.to" type="button" :aria-pressed="label === item.label && to === item.to"
            @click="label = item.label; to = item.to">{{ item.label }}</button>
        </div>
        <details v-if="type === 'button' && savedButtons.length">
          <summary>Insert a linked button component</summary>
          <button v-for="{ block } in savedButtons" :key="block.id" type="button" @click="insertComponent(block.id)">
            {{ block.componentName }}
          </button>
        </details>
        <label>Button text<input v-model="label" required></label>
        <label>Destination<AdminDestinationSelect v-model="to" :destinations="e.destinations" /></label>
      </template>
      <fieldset>
        <legend>Layer size {{ preset === 'Auto' ? '' : '· ' + width + '% × ' + height + ' rem' }}</legend>
        <div class="choices">
          <button v-for="name in sizes" :key="name" type="button" :aria-pressed="name === preset" @click="choose(name)">{{ name }}</button>
        </div>
      </fieldset>
      <template v-if="preset === 'Custom'">
        <p>Drag to size the layer or enter dimensions below.</p>
        <div class="pad" @pointerdown="draw" @pointermove="draw" @lostpointercapture="origin = undefined">
          <div :style="{ left: left + '%', top: top / 64 * 100 + '%', width: width + '%', height: Math.min(height, 64) / 64 * 100 + '%' }" />
        </div>
        <div class="choices">
          <label>Width (%)<input v-model.number="width" type="number" min="15" max="100" required @input="left = 0"></label>
          <label>Height (rem)<input v-model.number="height" type="number" min="1" max="250" required @input="top = 0"></label>
        </div>
      </template>
      <footer>
        <button type="button" @click="dialog?.close()">Cancel</button>
        <button class="confirm" :disabled="!valid">Insert layer</button>
      </footer>
    </form>
  </dialog>
</template>

<style scoped>
dialog { margin:auto; width:min(540px,94vw); max-height:90dvh; border-radius:16px; background:white; color:#18382d; box-shadow:0 16px 64px #102e2533; font-size:13px }
dialog::backdrop { background:#102e2566 }
form,label { display:grid; gap:14px; padding:20px; grid-template-columns:minmax(0,1fr) }
label { gap:6px; padding:0 }
header,footer,.choices { display:flex; align-items:center; gap:7px; flex-wrap:wrap }
header { justify-content:space-between }
h2 { font-size:18px; font-weight:650 }
footer { justify-content:flex-end; position:sticky; bottom:0; padding:10px 0; background:white }
summary { cursor:pointer; margin-bottom:8px }
[role=alert] { color:#aa2828 }
.choices select { max-width:100% }
legend { margin-bottom:7px }
button,input,select,textarea { border:1px solid #d4dfda; border-radius:8px; padding:9px 12px; min-width:0 }
button:hover,button[aria-pressed=true] { background:#edf9f2; border-color:#168351 }
button.confirm { background:#117447; color:white }
.choices > * { flex:1; min-width:fit-content }
.choices label { min-width:110px }
.selection { display:grid; grid-template-columns:78px minmax(0,1fr); align-items:center; gap:12px }
.gallery { display:grid; grid-template-columns:repeat(auto-fill,minmax(105px,1fr)); gap:6px; max-height:30vh; overflow:auto }
.gallery button { padding:5px; font-size:11px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
img { width:100%; height:76px; object-fit:cover; border-radius:5px }
.pad { position:relative; height:155px; cursor:crosshair; touch-action:none; overflow:hidden; background:radial-gradient(#bbcdc4 1px,transparent 1px) 0 0/12px 12px #f6faf8 }
.pad div { position:absolute; background:#11915922; border:1px solid #119159; pointer-events:none }
</style>
