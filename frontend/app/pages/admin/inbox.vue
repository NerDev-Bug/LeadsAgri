<script setup lang="ts">
import { siteFocus } from '~/utils/siteFocus'
import { inboxDate, inquiryStatuses, senderInitials, type Inquiry, type Subscriber } from '~/utils/adminInbox'
import { moduleEditsKey } from '~/composables/useAdminSignOut'
import { errorMessage } from '~/utils/errors'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Inbox' })

type Tab = 'inquiries' | 'subscriptions'
type Counts = Record<'unread' | 'in_progress' | 'resolved' | 'due' | 'active' | 'unsubscribed', number>
interface Result {
  data: (Inquiry | Subscriber)[]
  opened?: Inquiry | null
  last_page: number
  total: number
  counts: Counts
}

const client = useSanctumClient()
const { push } = useAdminToast()
const tab = ref<Tab>(useRoute().query.tab === 'subscriptions' ? 'subscriptions' : 'inquiries')
const status = ref('')
const search = ref('')
const page = ref(1)
const busy = ref(!siteFocus.enabled)
const updating = ref(false)
const error = ref('')
const dirty = ref(false)
const locked = computed(() => dirty.value || updating.value)
const selectedId = ref<number>()
const opened = ref<Inquiry>()
const editing = ref<Inquiry>()
const reading = ref(false)
const editorRevision = ref(0)
const box = useTemplateRef<HTMLElement>('box')
const confirmDialog = useTemplateRef<HTMLDialogElement>('confirmDialog')
const pendingOptOut = ref<Subscriber>()
const { isAuthenticated } = useSanctumAuth()
provide(moduleEditsKey, reactive({ dirty, saving: updating }))
const result = ref<Result>()
const counts = ref<Counts>()
const inquiries = computed(() => tab.value === 'inquiries' ? (result.value?.data ?? []) as Inquiry[] : [])
const subscribers = computed(() => tab.value === 'subscriptions' ? (result.value?.data ?? []) as Subscriber[] : [])
const latest = computed(() => inquiries.value.find(item => item.id === selectedId.value)
  || (opened.value?.id === selectedId.value ? opened.value : undefined))
const selected = computed(() => dirty.value ? editing.value : latest.value)
const newer = computed(() => dirty.value && latest.value && latest.value.version !== editing.value?.version)
const contacts = computed(() => counts.value ? counts.value.active + counts.value.unsubscribed : undefined)
const icons = { all: 'inbox', unread: 'mail', in_progress: 'clock', resolved: 'complete', due: 'calendar', active: 'users', unsubscribed: 'minus' }
const filtered = computed(() => !!(search.value || status.value))
const quantity = computed(() => {
  const total = result.value?.total ?? 0
  return total + ' ' + (tab.value === 'inquiries' ? (total === 1 ? 'inquiry' : 'inquiries') : (total === 1 ? 'subscriber' : 'subscribers'))
})
const options = { ...inquiryStatuses, due: 'Follow-up due', active: 'Subscribed', unsubscribed: 'Unsubscribed' }
const totalCount = computed(() => counts.value && tab.value === 'inquiries'
  ? counts.value.unread + counts.value.in_progress + counts.value.resolved : contacts.value)
const badges = computed(() => tab.value === 'inquiries'
  ? ['unread', 'in_progress', 'due', 'resolved'] as const
  : ['active', 'unsubscribed'] as const)

let request = 0
let delay: ReturnType<typeof setTimeout>
async function load(number = 1, background = false): Promise<boolean> {
  if (siteFocus.enabled) return false
  clearTimeout(delay)
  const ticket = ++request
  busy.value = !background
  if (!background && number !== page.value) selectItem()
  const id = selectedId.value
  try {
    const data = await client<Result>('/api/admin/inbox/' + tab.value, {
      query: { page: number, status: status.value || undefined, search: search.value.trim() || undefined,
        opened: id, sync: background ? 1 : undefined },
      retry: 0, timeout: 10000,
    })
    if (ticket !== request || (background && (updating.value || id !== selectedId.value))) return false
    if (number > data.last_page) return await load(data.last_page, background)
    error.value = ''
    page.value = number
    result.value = data
    counts.value = data.counts
    opened.value = data.opened ?? undefined
    return true
  }
  catch {
    if (ticket !== request || background || dirty.value) return false
    result.value = undefined
    error.value = 'Could not load the inbox. Please try again.'
    return false
  }
  finally { if (ticket === request) busy.value = false }
}

function changeTab(value: Tab) {
  if (value === tab.value || locked.value) return
  result.value = undefined
  search.value = ''
  status.value = ''
  tab.value = value
}
watch([tab, status, search], ([type, filter], [oldType, oldFilter]) => {
  request++
  reading.value = false
  selectedId.value = undefined
  opened.value = undefined
  clearTimeout(delay)
  if (type !== oldType || filter !== oldFilter) load()
  else {
    busy.value = true
    delay = setTimeout(() => load(), 350)
  }
})

function leaveDetail() {
  if (updating.value || (dirty.value && !window.confirm('Discard the unsaved changes to this inquiry?'))) return false
  if (dirty.value) {
    editorRevision.value++
    push('Unsaved inquiry changes discarded.', 'danger')
  }
  dirty.value = false
  return true
}
function draftChanged(changed: boolean) {
  if (changed && !dirty.value) editing.value = latest.value
  dirty.value = changed
  if (changed) reading.value = true
}
function selectItem(item?: Inquiry) {
  if (item?.id !== selected.value?.id && !leaveDetail()) return
  selectedId.value = item?.id
  opened.value = undefined
  reading.value = !!item
  if (item) void startInquiry(item)
  if (window.matchMedia('(max-width: 900px)').matches) {
    nextTick(() => scrollToAdminSection(box.value))
  }
}
async function startInquiry(item: Inquiry) {
  if (locked.value || busy.value || item.status !== 'unread') return
  updating.value = true
  try {
    const updated = await client<Inquiry>('/api/admin/inbox/inquiries/' + item.id, {
      method: 'PATCH', retry: 0, body: { action: 'start', version: item.version },
    })
    // A row leaves the Unread filter immediately. Keep its detail open for the reply.
    selectedId.value = updated.id
    opened.value = updated
    Object.assign(item, updated)
    // Keep the follow-up date together on narrow screens.
    const date = updated.follow_up_on?.replaceAll('-', '\u2011')
    push(date ? 'In progress. Follow\u2011up on ' + date + '.' : 'Inquiry in progress.', 'pending')
  }
  catch (cause) {
    push(errorMessage(cause, 'Could not start this inquiry. Please try again.'), 'error')
  }
  finally {
    updating.value = false
    await load(page.value)
  }
}
function clearFilters() {
  search.value = ''
  status.value = ''
}
function askToUnsubscribe(item: Subscriber) {
  pendingOptOut.value = item
  confirmDialog.value?.showModal()
}
function saved(value: Inquiry['status']) {
  const resolved = value === 'resolved'
  opened.value = undefined
  if (resolved) selectedId.value = undefined
  reading.value = false
  if (value === 'in_progress') push('Inquiry saved. In progress.', 'pending')
  else push(resolved ? 'Inquiry resolved. Follow-up cleared.' : 'Inquiry marked as unread.')
  load(page.value)
}

async function unsubscribe() {
  const item = pendingOptOut.value
  if (updating.value || !item) return
  updating.value = true
  confirmDialog.value?.close()
  try {
    await client('/api/admin/inbox/subscriptions/' + item.id + '/unsubscribe', { method: 'POST', body: { confirmed: true } })
    push('Subscriber marked as unsubscribed.', 'danger')
    await load(page.value)
  }
  catch (cause) { push(errorMessage(cause, 'Could not update the subscription.'), 'error') }
  finally { updating.value = false }
}

useLiveRefresh('inbox', () => busy.value || updating.value || !!pendingOptOut.value, () => load(page.value, true))
function beforeUnload(event: BeforeUnloadEvent) {
  if (!locked.value) return
  event.preventDefault()
  event.returnValue = true
}
onBeforeRouteLeave(() => !isAuthenticated.value || leaveDetail())
onMounted(() => {
  if (siteFocus.enabled) return
  load()
  window.addEventListener('beforeunload', beforeUnload)
})
onBeforeUnmount(() => {
  request++
  clearTimeout(delay)
  window.removeEventListener('beforeunload', beforeUnload)
})
</script>

<template>
  <AdminModuleShell title="Inbox" :description="tab === 'inquiries'
    ? 'Open an unread inquiry to start work and schedule a follow-up for tomorrow.'
    : 'Review newsletter signups and manage opt-out requests.'">
    <template v-if="!siteFocus.enabled" #actions>
      <div class="switcher" role="group" aria-label="Inbox view">
        <button v-for="type in (['inquiries', 'subscriptions'] as const)" :key="type" type="button"
          :aria-pressed="tab === type" :disabled="locked" @click="changeTab(type)">
          <AdminIcon :name="type === 'inquiries' ? 'mail' : 'users'" :size="16" />
          {{ type === 'inquiries' ? 'Inquiries' : 'Subscriptions' }}
          <span v-if="type === 'subscriptions' && contacts" aria-hidden="true">{{ contacts }}</span>
        </button>
      </div>
    </template>
    <p v-if="siteFocus.enabled" class="admin-empty">Inquiries and subscriptions are disabled for this version of the website.</p>
    <div v-else class="mailbox" :class="{ reading: reading && selected }">
      <div class="summary-grid" :class="{ subscriptions: tab === 'subscriptions' }" role="group" aria-label="Filter by status">
        <button type="button" :aria-pressed="!status" class="summary-item" :disabled="locked" @click="status = ''">
          <span class="metric"><AdminIcon :name="icons.all" :size="20" /></span>
          <span>All {{ tab === 'inquiries' ? 'inquiries' : 'subscribers' }}</span>
          <strong>{{ totalCount ?? '–' }}</strong>
        </button>
        <button v-for="key in badges" :key="key" type="button" :aria-pressed="status === key" :disabled="locked"
          :class="['summary-item', key]" @click="status = key">
          <span class="metric"><AdminIcon :name="icons[key]" :size="20" /></span>
          <span>{{ options[key] }}</span>
          <strong>{{ counts?.[key] ?? '–' }}</strong>
        </button>
      </div>

      <div ref="box" class="inbox-panel" :class="{ 'has-thread': selected || inquiries.length }">
        <div class="directory">
          <div class="inbox-tools">
            <label class="search-box">
              <AdminIcon name="search" :size="17" />
              <input v-model="search" type="search" :aria-label="'Search ' + tab" maxlength="150" :disabled="locked"
                :placeholder="tab === 'inquiries' ? 'Search inquiries' : 'Search email address'">
            </label>
          </div>
          <div class="list-meta">
            <span aria-live="polite">{{ busy ? 'Loading…' : result ? quantity : '' }}</span>
            <button v-if="tab === 'inquiries'" type="button" class="mine" :aria-pressed="status === 'mine'" :disabled="locked"
              @click="status = status === 'mine' ? '' : 'mine'">
              <AdminIcon :name="status === 'mine' ? 'check' : 'users'" :size="14" />Assigned to me
            </button>
            <span v-else>Philippine time</span>
          </div>

          <div v-if="error" class="blank" role="alert">
            <AdminIcon name="alert" :size="28" />
            <strong>{{ error }}</strong>
            <button class="admin-btn admin-btn-soft" type="button" @click="load(page)">Try again</button>
          </div>
          <AdminLoadingRows v-else-if="busy && !result?.data.length" />
          <div v-else-if="!result?.data.length" class="blank" role="status">
            <div class="blank-art">
              <AdminIcon :name="filtered ? 'search' : tab === 'inquiries' ? 'mail' : 'users'" :size="35" />
              <i v-if="!filtered"><AdminIcon name="sprout" :size="17" /></i>
            </div>
            <strong>{{ filtered ? 'No matching ' + tab + '.' : tab === 'inquiries' ? 'No inquiries yet' : 'No subscribers yet' }}</strong>
            <p v-if="filtered">Try a different search or return to the full list.</p>
            <p v-else>{{ tab === 'inquiries' ? 'Messages sent through the Contact Us form will appear here.' : 'People who subscribe in the website footer will appear here.' }}</p>
            <button v-if="filtered" type="button" class="admin-btn admin-btn-soft" @click="clearFilters">Clear filters</button>
            <NuxtLink v-else-if="tab === 'inquiries'" class="empty-link" to="/contact-us" target="_blank">
              View contact form <AdminIcon name="external" :size="14" />
            </NuxtLink>
          </div>
          <template v-else>
            <div v-if="tab === 'inquiries'" class="messages" :aria-busy="busy">
              <button v-for="item in inquiries" :key="item.id" class="inquiry-row" type="button" :disabled="updating || busy"
                :aria-pressed="item.id === selected?.id" :class="{ chosen: item.id === selected?.id }" @click="selectItem(item)">
                <span class="from"><strong>{{ item.name }}</strong><time>{{ inboxDate(item.created_at) }}</time></span>
                <span class="topic">{{ item.topic }}</span>
                <span class="preview">{{ item.message }}</span>
                <span class="labels">
                  <span :class="['badge', item.status]">{{ inquiryStatuses[item.status] }}</span>
                  <span v-if="item.follow_up_on" class="due-date"><AdminIcon name="calendar" :size="13" />{{ item.follow_up_on }}</span>
                  <span v-if="item.assignee" class="owner">{{ item.assignee }}</span>
                </span>
              </button>
            </div>
            <div v-else class="subscribers" :aria-busy="busy">
              <div class="subscriber-row table-head"><span>Subscriber</span><span>Signed up</span><span>Status</span><span>Actions</span></div>
              <div v-for="item in subscribers" :key="item.id" class="subscriber-row">
                <div class="subscriber"><span aria-hidden="true">{{ senderInitials(item.email) }}</span><strong>{{ item.email }}</strong></div>
                <time><span>Signed up </span>{{ inboxDate(item.created_at) }}</time>
                <div class="state">
                  <span :class="['badge', item.unsubscribed_at ? 'unsubscribed' : 'active']">{{ item.unsubscribed_at ? 'Unsubscribed' : 'Subscribed' }}</span>
                  <time v-if="item.unsubscribed_at">{{ inboxDate(item.unsubscribed_at) }}</time>
                </div>
                <button v-if="!item.unsubscribed_at" class="admin-btn admin-btn-danger admin-btn-sm" type="button"
                  :disabled="updating" @click="askToUnsubscribe(item)">Unsubscribe</button>
              </div>
            </div>
            <div v-if="result.last_page > 1" class="paging">
              <button class="admin-btn admin-btn-ghost admin-btn-icon" aria-label="Previous page" :disabled="busy || locked || page === 1" @click="load(page - 1)"><AdminIcon name="chevronLeft" :size="15" /></button>
              Page {{ page }} of {{ result.last_page }}
              <button class="admin-btn admin-btn-ghost admin-btn-icon" aria-label="Next page" :disabled="busy || locked || page === result.last_page" @click="load(page + 1)"><AdminIcon name="chevronRight" :size="15" /></button>
            </div>
          </template>
        </div>
        <div v-if="selected" class="detail" :inert="busy || updating">
          <div v-if="newer" class="newer" role="status">
            This inquiry changed while you were editing. Your changes are still here.
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" @click="leaveDetail">Load latest version</button>
          </div>
          <AdminInquiryDetail :key="[selected.id, selected.version, editorRevision].join('-')" :item="selected"
            :outdated="!!newer"
            @dirty="draftChanged" @saving="updating = $event" @back="selectItem()"
            @contact="startInquiry(selected)" @reload="leaveDetail() && load(page)" @saved="saved" />
        </div>
        <div v-else-if="inquiries.length" class="detail blank thread-prompt">
          <AdminIcon name="mail" :size="32" />
          <strong>Select an inquiry</strong>
          <p>Choose a message to see its details and follow-up options.</p>
        </div>
      </div>
      <dialog ref="confirmDialog" class="opt-out" aria-labelledby="opt-out-title" @click.self="confirmDialog?.close()" @close="pendingOptOut = undefined">
        <div>
          <h2 id="opt-out-title">Unsubscribe this contact?</h2>
          <p><strong>{{ pendingOptOut?.email }}</strong> will leave the active newsletter list. Their signup date and opt-out date will stay on file.</p>
          <div class="confirm-actions">
            <button type="button" class="admin-btn admin-btn-ghost" autofocus @click="confirmDialog?.close()">Cancel</button>
            <button type="button" class="admin-btn admin-btn-danger" @click="unsubscribe">Confirm unsubscribe</button>
          </div>
        </div>
      </dialog>
    </div>
  </AdminModuleShell>
</template>

<style scoped>
.switcher,.switcher button,.metric,.inbox-tools,.search-box,.list-meta,.mine,.from,.labels,.due-date,.paging,.subscriber,.empty-link,.confirm-actions { display: flex; align-items: center; }
.switcher { gap: 3px; padding: 4px; border-radius: 11px; background: #e5eee8; max-width: 100%; }
.switcher button { padding: 10px 15px; color: #536759; gap: 8px; border-radius: 8px; font-size: 14px; font-weight: 580; }
.switcher button[aria-pressed=true] { color: #075a38; background: white; box-shadow: 0 1px 4px #16382620; }
.switcher span { color: #12653c; font-size: 12px; padding: 2px 7px; border-radius: 20px; background: #d8ebdf; }
.mailbox { color: #1c362a; --line: #dfe8e2; }
.summary-grid { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 12px; margin: 0 0 16px; }
.summary-item,.inbox-panel { background: white; }
.summary-grid.subscriptions { grid-template-columns: repeat(3,minmax(0,1fr)); }
.summary-item { --accent: #3c6250; --tint: #eef5f1; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 3px 14px; padding: 16px; border: 1px solid var(--line); border-radius: 13px; color: #52685b; text-align: left; font-size: 13px; font-weight: 550; }
.metric { grid-row: 1/3; width: 42px; height: 42px; border-radius: 12px; background: var(--tint); color: var(--accent); justify-content: center; }
.summary-item strong { color: #163427; font-size: 24px; font-weight: 650; letter-spacing: -.025em; line-height: 1.15; }
.summary-item.unread { --tint: #e8f2ff; --accent: #2360a1; }
.summary-item.in_progress { --tint: #fff1b6; --accent: #795204; }
.summary-item.unsubscribed { --tint: #ffe9e6; --accent: #a42c23; }
.summary-item.due { --tint: #fff0e8; --accent: #b04f1a; }
.summary-item.resolved,.summary-item.active { --tint: #e3f4e8; --accent: #147545; }
.summary-item:hover { background: #f7fbf9; border-color: #a2bbae; }
.summary-item[aria-pressed=true] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); background: var(--tint); color: var(--accent); }
.inbox-panel { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; scroll-margin-top: 12px; }
.has-thread { display: grid; grid-template-columns: clamp(325px,32%,430px) minmax(0,1fr); }
.directory { min-width: 0; display: flex; flex-direction: column; }
.has-thread .directory { border-right: 1px solid var(--line); }
.inbox-tools { padding: 16px 18px 0; gap: 8px; }
.search-box { min-height: 40px; color: #557064; background: #fff; border: 1px solid #d6e3dc; border-radius: 7px; }
.search-box { padding-inline: 12px; gap: 9px; flex: 1; max-width: 470px; min-width: 0; }
.search-box input { flex: 1; width: 0; min-width: 0; background: transparent; font-size: 13px; color: #172d23; padding: 0; border: none; box-shadow: none; outline: none; }
.search-box:focus-within { border-color: #0c7648; box-shadow: 0 0 0 3px #e7f4eb; }
.newer { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; padding: 12px 18px; background: #fff5dc; color: #78500d; }
.list-meta { justify-content: space-between; padding: 13px 18px; font-size: 12px; color: #587064; gap: 8px; }
.mine { gap: 6px; color: #146b46; font-weight: 600; }
.mine[aria-pressed=true],.mine:hover { text-decoration: underline; text-underline-offset: 3px; }
.inbox-tools,.list-meta { background: #f8faf9; }
.list-meta { flex-wrap: wrap; }
.messages { overflow: auto; max-height: max(470px,calc(100dvh - 438px)); }
.inquiry-row { display: grid; grid-template-columns: minmax(0,1fr); text-align: left; width: 100%; padding: 16px 18px; border-top: 1px solid #e6ede8; gap: 5px; }
.inquiry-row:hover { background: #f6f7f9; }
.thread-prompt { align-content: center; min-height: 280px; color: #536274; border-top: 0; }
.from { justify-content: space-between; gap: 10px; font-size: 14px; }
.from strong,.topic,.preview,.owner { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0; }
.from time { color: #617469; font-size: 11px; flex: none; }
.topic { font-weight: 570; }
.preview { font-size: 13px; color: #627368; }
.labels { flex-wrap: wrap; gap: 7px; margin-top: 5px; }
.badge { display: inline-flex; align-items: center; gap: 6px; border-radius: 16px; background: #f1f3f2; color: #56665d; padding: 4px 9px; font-size: 11px; line-height: 1.25; font-weight: 620; }
.badge::before { content: ''; background: currentColor; width: 6px; height: 6px; border-radius: 50%; }
.badge.unread { color: #205b9b; background: #e5efff; }
.badge.in_progress { color: #795204; background: #fff1b6; }
.badge.unsubscribed { color: #a42c23; background: #ffe9e6; }
.badge.active,.badge.resolved { color: #11643d; background: #e1f4e9; }
.due-date,.owner { font-size: 11px; color: #516256; gap: 4px; }
.paging { margin-top: auto; justify-content: space-between; padding: 12px 18px; color: #53675b; border-top: 1px solid var(--line); }
.subscriber-row { display: grid; grid-template-columns: minmax(0,1fr) minmax(155px,.55fr) minmax(165px,.5fr) 120px; align-items: center; gap: 14px; padding: 16px 20px; border-top: 1px solid #e6ede8; overflow-wrap: anywhere; }
.table-head { background: #f5f8f6; color: #55675d; font-size: 12px; font-weight: 600; padding-block: 12px; }
.subscriber { gap: 10px; }
.subscriber strong { font-size: 14px; font-weight: 580; }
.subscriber > span { display: grid; place-items: center; flex: none; background: #e6f2eb; color: #176843; width: 36px; height: 36px; border-radius: 50%; font-weight: 650; }
.state { display: grid; gap: 4px; justify-items: start; }
.subscriber-row time { color: #546b5d; }
.subscriber-row time span { display: none; }
.table-head span:last-child,.subscriber-row > button { justify-self: end; }
.blank { display: grid; justify-items: center; text-align: center; gap: 9px; padding: 42px 15px 56px; border-top: 1px solid var(--line); }
.blank-art { position: relative; display: grid; place-items: center; color: #14734a; background: #e7f5eb; border-radius: 22px; width: 70px; height: 70px; margin: 0 auto 10px; }
.blank-art i { position: absolute; display: grid; place-items: center; right: -6px; bottom: -3px; background: #ffdf77; border: 3px solid white; color: #56510a; width: 32px; height: 32px; border-radius: 50%; }
.blank strong { font-weight: 650; font-size: 18px; }
.blank p { max-width: 360px; color: #5a7063; font-size: 14px; margin: 0; line-height: 1.6; }
.blank .empty-link { color: #07633f; gap: 6px; font-weight: 620; margin-top: 8px; }
.opt-out { width: min(405px,calc(100vw - 28px)); margin: auto; border-radius: 16px; background: white; color: #183528; padding: 0; border: 0; }
.opt-out > div { padding: 23px; overflow-wrap: anywhere; }
.opt-out h2 { font-size: 18px; margin: 0; font-weight: 640; color: inherit; }
.opt-out p { color: #52695a; font-size: 14px; margin: 12px 0 20px; line-height: 1.55; }
.opt-out::backdrop { background: #0b2f235e; }
.confirm-actions { justify-content: end; gap: 8px; flex-wrap: wrap; }
@media(min-width:901px) {
  .inquiry-row.chosen { background: #edf7f1; box-shadow: inset 3px 0 #148253; }
}
@media(max-width:1080px) {
  .summary-item { padding: 13px; gap: 3px 8px; font-size: 12px; }
  .metric { width: 34px; height: 34px; }
}
@media(max-width:900px) {
  .has-thread { display: block; }
  .has-thread .directory { border-right: 0; }
  .mailbox.reading .directory,.mailbox.reading .summary-grid,.mailbox:not(.reading) .detail { display: none; }
  .messages { max-height: none; }
  .summary-grid { gap: 8px; }
  .summary-item { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 5px; }
  .subscriber-row { grid-template-columns: minmax(0,1fr) auto; gap: 8px; padding: 14px; }
  .subscriber-row .subscriber { grid-column: 1/-1; }
  .subscriber-row time { font-size: 12px; grid-column: 1/-1; }
  .subscriber-row time span { display: inline; }
  .table-head { display: none; }
}
@media(max-width:660px) {
  .switcher { width: 100%; }
  .switcher button { flex: 1 1 auto; justify-content: center; }
  .summary-grid,.summary-grid.subscriptions { grid-template-columns: repeat(2,minmax(0,1fr)); margin-bottom: 14px; gap: 6px; }
  .summary-grid .summary-item { gap: 5px; flex-direction: row; align-items: center; justify-content: space-between; padding: 9px 10px; min-height: 40px; border-radius: 9px; }
  .summary-item:first-child { grid-column: 1/-1; }
  .metric { display: none; }
  .summary-item strong { font-size: 13px; color: var(--accent); }
  .switcher button { font-size: 13px; padding: 10px; gap: 5px; }
  .inbox-tools { padding: 12px 12px 0; }
  .list-meta,.inquiry-row { padding-inline: 13px; }
  .from { align-items: start; flex-wrap: wrap; gap: 4px; }
}
@media(max-width:365px) { .switcher button svg { display: none; } }
</style>
