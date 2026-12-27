<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = defineProps<{ destinations: AdminDestination[], current: string, caption?: string, hint?: string, addLabel?: boolean, sources?: boolean }>()
const emit = defineEmits<{ choose: [to: string, label?: string], close: [] }>()
const dialog = useTemplateRef('dialog')
const label = ref('')
const query = ref(/^https:\/\//i.test(props.current) ? props.current : '')
const search = computed(() => query.value.trim().toLowerCase())
const matches = computed(() => props.destinations.filter(item =>
  [item.label, item.to, item.group].join(' ').toLowerCase().includes(search.value)))
const external = computed(() => {
  if (props.sources || !search.value.startsWith('https://')) return ''
  try {
    const url = new URL(query.value.trim())
    return !url.username && !url.password && url.protocol === 'https:' ? url.href : ''
  }
  catch { return '' }
})
function choose(to?: string) {
  if (!to) return
  emit('choose', to, label.value || undefined)
  emit('close')
}
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="admin-app picker" :aria-label="sources ? 'Choose source' : 'Choose destination'" @cancel.prevent="emit('close')" @click.self="emit('close')">
    <header>
      <AdminIcon name="link" :size="17" /><span>{{ caption || 'Link to' }}</span>
      <button aria-label="Close link picker" type="button" @click="emit('close')"><AdminIcon name="close" :size="17" /></button>
    </header>
    <p v-if="hint" class="admin-help">{{ hint }}</p>
    <input v-if="addLabel" v-model="label" class="admin-input" placeholder="Link label (defaults to destination name)" aria-label="Link label" maxlength="48">
    <input v-model="query" class="admin-input" autofocus :placeholder="sources ? 'Find a section…' : 'Find a page, section or product, or paste https://…'"
      :aria-label="sources ? 'Find a source' : 'Find a destination'"
      @focus="($event.target as HTMLInputElement).select()" @keydown.enter.prevent="choose(external || matches[0]?.to)">
    <div class="choices">
      <button v-if="external" type="button" @click="choose(external)">Link to website<small>{{ external }}</small></button>
      <button v-for="item in matches" :key="item.to" type="button" @click="choose(item.to)">
        {{ item.label }}<small>{{ item.group || (item.custom ? 'Your pages' : 'Site pages') }}<template v-if="!sources"> · {{ item.to }}</template></small>
      </button>
      <p v-if="!external && !matches.length" class="admin-help">{{ sources ? 'No matching section. Try another name.' : 'No match. Try a shorter name or enter a complete HTTPS address.' }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.picker { width: min(500px, 94vw); margin: auto; min-height: 0; max-height: 85dvh; padding: 16px; background: white; border-radius: 16px; border: none; }
.picker::backdrop { background: #05281f9c; }
header { display: flex; gap: 8px; align-items: center; margin: 0 0 12px; font-weight: 650; }
header span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
input + input { margin-top: 8px; }
.picker > p { margin: 0 0 10px; }
header button { margin-left: auto; padding: 8px; }
.choices { display: grid; max-height: 52dvh; overflow-y: auto; margin-top: 12px; }
.choices button { text-align: left; padding: 10px; border-bottom: 1px solid var(--ag-line); font-size: 13px; font-weight: 650; overflow-wrap: anywhere; }
.choices button:hover, .choices button:focus-visible { background: var(--ag-soft); }
small { display: block; font-size: 12px; color: var(--ag-muted); font-weight: 450; margin-top: 2px; }
</style>
