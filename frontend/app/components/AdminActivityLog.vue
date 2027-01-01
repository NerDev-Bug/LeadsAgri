<script setup lang="ts">
const props = defineProps<{ teamAccess: boolean }>()

const categories = {
  account: ['Sign-in & sign-out', 'shield'],
  draft: ['Inputs & drafts', 'edit'],
  publish: ['Publishing', 'check'],
  archive: ['Archive', 'archive'],
  inbox: ['Inbox', 'mail'],
  tools: ['Media & backups', 'database'],
  view: ['Views & filters', 'eye'],
  failed: ['Failed attempts', 'alert'],
} as const
interface Activity {
  id: number
  actor: 'Admin' | 'SuperAdmin' | null
  category: keyof typeof categories
  action: string
  module: string
  detail: string | null
  created_at: string
}

const client = useSanctumClient()
const { flush, missed } = useAdminActivity()
const category = ref('')
const scope = ref(props.teamAccess ? 'team' : 'mine')
const rows = ref<Activity[]>([])
const cursors = ref<number[]>([])
const next = ref<number | null>(null)
const busy = ref(true)
const error = ref(false)
const date = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' })
const clock = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit' })
let request = 0

async function load(history: number[] = [], background = false) {
  const ticket = ++request
  busy.value = !background
  if (!background) error.value = false
  try {
    if (!background) await flush()
    if (ticket !== request) return false
    const result = await client<{ data: Activity[], next: number | null }>('/api/admin/activity', {
      query: { scope: scope.value, category: category.value || undefined, before: history.at(-1) },
      retry: 0,
    })
    if (ticket !== request) return false
    if (!Array.isArray(result?.data)) throw new Error('Activity unavailable')
    rows.value = result.data.slice(0, 5)
    next.value = result.next
    cursors.value = history
    error.value = false
    return true
  }
  catch {
    if (ticket === request && (!background || !rows.value.length)) error.value = true
    return false
  }
  finally { if (ticket === request) busy.value = false }
}
useLiveRefresh('activity', () => busy.value || cursors.value.length > 0, () => load([], true))
function older() {
  if (next.value) load([...cursors.value, next.value])
}
onMounted(() => nextTick(() => load()))
watch([category, scope], () => {
  rows.value = []
  cursors.value = []
  next.value = null
  load()
})
onBeforeUnmount(() => { request++ })
</script>

<template>
  <section class="activity-log" aria-labelledby="activity-title">
    <div class="log-heading">
      <h2 id="activity-title">Activity log</h2>
      <div class="filters">
        <select v-if="teamAccess" v-model="scope" aria-label="Whose activity">
          <option value="team">All admins</option>
          <option value="mine">My activity</option>
        </select>
        <select v-model="category" aria-label="Activity type">
          <option value="">All activities</option>
          <option v-for="([label], value) in categories" :key="value" :value="value">{{ label }}</option>
        </select>
      </div>
    </div>
    <div class="feed" :aria-busy="busy">
      <p v-if="missed" class="warning" role="status">Some local interactions could not be recorded.</p>
      <div v-for="row in rows" :key="row.id" class="event">
        <span class="event-icon" :class="row.category"><AdminIcon :name="categories[row.category][1]" :size="17" /></span>
        <div class="summary">
          <strong>{{ row.action }}</strong>
          <div v-if="row.detail" class="detail">{{ row.detail }}</div>
        </div>
        <div class="context">
          <span v-if="row.actor" class="role" :class="{ super: row.actor === 'SuperAdmin' }">{{ row.actor }}</span>
          <span v-else>Unknown account</span>
          <span class="area">{{ row.module }}</span>
        </div>
        <time :datetime="row.created_at">
          {{ date.format(new Date(row.created_at)) }} · {{ clock.format(new Date(row.created_at)) }}
        </time>
      </div>
      <div v-if="busy && !rows.length" role="status">
        <span class="sr-only">Loading activity…</span>
        <AdminLoadingRows />
      </div>
      <div v-else-if="error" class="status" role="alert">
        Activity could not be loaded.
        <button type="button" @click="load()">Try again</button>
      </div>
      <div v-else-if="!rows.length" class="status" role="status">
        {{ category ? 'No activity in this category yet.' : 'No activity recorded yet.' }}
      </div>
      <div v-if="rows.length" class="pages">
        <span>Philippine time</span>
        <template v-if="next || cursors.length">
          <button type="button" aria-label="Previous activity page" :disabled="busy || !cursors.length" @click="load(cursors.slice(0,-1))">
            <AdminIcon name="chevronLeft" :size="16" />
          </button>
          <span aria-live="polite">Page {{ cursors.length + 1 }}</span>
          <button type="button" aria-label="Next activity page" :disabled="busy || !next" @click="older">
            <AdminIcon name="chevronRight" :size="16" />
          </button>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
section.activity-log { margin: 30px 0 0; max-width: none; padding: 0; color: #173427; }
.log-heading,.filters,.pages { display: flex; align-items: center; gap: 9px; }
.log-heading { justify-content: space-between; margin-bottom: 15px; }
.log-heading h2 { margin: 0; font-size: 21px; font-weight: 650; letter-spacing: -.025em; line-height: 1.25; color: inherit; }
.activity-log button,.filters select { font: inherit; font-size: 13px; color: #2d4639; background: white; border: 1px solid #d9e5de; border-radius: 9px; cursor: pointer; padding: 7px 10px; min-height: 36px; }
.activity-log button { display: inline-grid; place-items: center; width: 36px; padding: 0; color: #116440; }
.activity-log button:hover { background: #eff7f2; }
.activity-log button:disabled { opacity: .5; cursor: default; }
.filters select { width: auto; min-width: 0; }
.feed { background: white; border: 1px solid #dce5df; border-radius: 16px; padding-inline: clamp(14px,2vw,24px); box-shadow: 0 2px 4px #17382705; }
.event { display: grid; grid-template-columns: auto minmax(0,1.4fr) minmax(0,1fr) auto; gap: 14px; padding: 15px 0; align-items: center; font-size: 14px; overflow-wrap: anywhere; }
.event + .event,.pages { border-top: 1px solid #edf1ee; }
.event-icon { width: 36px; height: 36px; background: #e9f5ed; color: #087242; border-radius: 11px; display: grid; place-items: center; }
.event-icon.draft { color: #255f91; background: #eaf2fd; }
.event-icon.view { color: #536961; background: #eff3f1; }
.event-icon.archive { color: #8f5910; background: #fff4dc; }
.event-icon.failed { color: #b53828; background: #fff0ea; }
.summary strong { font-weight: 630; }
.context,.detail,time,.pages { font-size: 13px; color: #55695d; }
.context { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 7px; }
.role { padding: 3px 8px; border-radius: 6px; color: #12623e; background: #e8f5ee; font-size: 11px; font-weight: 650; }
.role.super { color: #354c94; background: #edf1ff; }
.area { border-left: 1px solid #d1dbd5; padding-left: 7px; }
.detail { margin-top: 3px; }
time { text-align: right; font-variant-numeric: tabular-nums; }
.pages { padding-block: 12px; font-size: 12px; }
.pages > span:first-child { margin-right: auto; }
.status,.warning { color: #526758; text-align: center; padding: 22px 10px; font-size: 13px; }
.warning { margin: 0; color: #7c500f; }
.status button { width: auto; padding: 0 12px; }
@media(max-width:740px) {
  .log-heading { flex-wrap: wrap; margin-bottom: 12px; }
  .log-heading h2 { font-size: 19px; }
  .event { gap: 3px 10px; grid-template-columns: auto minmax(0,1fr); padding-block: 12px; }
  .event-icon { align-self: start; grid-row: 1/4; }
  .context,time { grid-column: 2; font-size: 12px; text-align: left; }
}
@media(max-width:520px) {
  .filters { width: 100%; gap: 6px; }
  .filters select { flex: 1 1 95px; font-size: 12px; padding: 6px 4px; }
  .pages { gap: 5px; font-size: 11px; }
}
</style>
