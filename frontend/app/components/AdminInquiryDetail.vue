<script setup lang="ts">
import { inquiryStatuses, inboxDate, senderInitials, type Inquiry } from '~/utils/adminInbox'
import type { AdminUser } from '~/types/admin'
import { errorMessage, isConflict } from '~/utils/errors'

const props = defineProps<{ item: Inquiry, outdated?: boolean }>()
const emit = defineEmits<{ back: [], contact: [], saved: [status: Inquiry['status']], reload: [], dirty: [value: boolean], saving: [value: boolean] }>()
const client = useSanctumClient()
const activity = useAdminActivity()
const { user } = useSanctumAuth<AdminUser>()
const status = ref(props.item.status)
const note = ref(props.item.staff_note ?? '')
const followUp = ref(props.item.follow_up_on ?? '')
const assignment = ref('keep')
const busy = ref(false)
const error = ref('')
const conflict = ref(false)
const formEdited = computed(() => note.value !== (props.item.staff_note ?? '')
  || assignment.value !== 'keep' || followUp.value !== (props.item.follow_up_on ?? ''))
const changed = computed(() => status.value !== props.item.status || formEdited.value)
const reply = computed(() => 'mailto:' + encodeURIComponent(props.item.email).replace('%40', '@')
  + '?subject=' + encodeURIComponent('Re: ' + props.item.topic.replace(/[\r\n]/g, ' ')))

watch(changed, value => emit('dirty', value), { flush: 'sync' })

function reset() {
  status.value = props.item.status
  note.value = props.item.staff_note ?? ''
  assignment.value = 'keep'
  followUp.value = props.item.follow_up_on ?? ''
  error.value = ''
}
async function save() {
  if (busy.value || conflict.value || props.outdated || !changed.value) return
  busy.value = true
  emit('saving', true)
  error.value = ''
  try {
    await activity.flush()
    await client('/api/admin/inbox/inquiries/' + props.item.id, {
      method: 'PATCH',
      body: {
        version: props.item.version, status: status.value, staff_note: note.value.trim() || null,
        assignment: assignment.value, follow_up_on: status.value === 'resolved' ? null : followUp.value || null,
      },
    })
    emit('dirty', false)
    emit('saved', status.value)
  }
  catch (cause) {
    conflict.value = isConflict(cause)
    error.value = errorMessage(cause, 'Unable to save. Please try again.')
  }
  finally {
    busy.value = false
    emit('saving', false)
  }
}
</script>

<template>
  <form class="thread" aria-label="Inquiry details" @submit.prevent="save">
    <button class="return" type="button" :disabled="busy" @click="emit('back')">
      <AdminIcon name="chevronLeft" :size="16" /> Back to inquiries
    </button>
    <div class="conversation">
      <div class="meta">
        <span>Inquiry #{{ item.id }}</span>
        <time>{{ inboxDate(item.created_at) }} PHT</time>
      </div>
      <div class="subject">
        <h2>{{ item.topic }}</h2>
        <span :class="['tag',item.status]">{{ inquiryStatuses[item.status] }}</span>
      </div>
      <div class="contact">
        <span class="avatar" aria-hidden="true">{{ senderInitials(item.name) }}</span>
        <div class="person">
          <strong>{{ item.name }}</strong>
          <span>{{ item.email }}</span>
        </div>
        <a class="reply" :href="reply" @click="emit('contact')"><AdminIcon name="reply" :size="16" />Reply by email</a>
      </div>
      <div class="contacts">
        <a :href="'tel:' + item.mobile.replace(/[^+0-9]/g, '')" @click="emit('contact')"><AdminIcon name="phone" :size="14" />{{ item.mobile }}</a>
        <span><AdminIcon name="pin" :size="14" />{{ item.city }}, {{ item.province }}</span>
      </div>
      <p class="message">{{ item.message }}</p>
    </div>
    <fieldset class="handling" :disabled="busy">
      <h3><AdminIcon name="clock" :size="17" />Follow-up</h3>
      <div class="routing">
        <label>Status
          <select v-model="status" class="admin-select" @change="!formEdited && save()">
            <option v-for="(label,key) in inquiryStatuses" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
        <label>Assigned to
          <select v-model="assignment" class="admin-select">
            <option value="keep">{{ item.assignee || 'Unassigned' }}</option>
            <option v-if="item.assigned_to !== user?.id" value="me">Assign to me</option>
            <option v-if="item.assigned_to" value="clear">Unassign</option>
          </select>
        </label>
        <label>Follow-up date
          <input v-model="followUp" :disabled="status === 'resolved'" type="date" class="admin-input">
        </label>
      </div>
      <p class="admin-help workflow-hint">
        {{ formEdited ? 'Save changes to apply your edits and status together.' : 'Status saves immediately. Resolved clears the follow-up. Unread also removes the assignment.' }}
      </p>
      <p v-if="status === 'resolved' && followUp" class="admin-help">Resolving this inquiry clears its follow-up date.</p>
      <label class="notes">
        <span>Internal note <small><AdminIcon name="lock" :size="12" />Admins only</small></span>
        <textarea v-model="note" class="admin-textarea" rows="3" maxlength="3000" placeholder="Record your last conversation or the next step." />
      </label>
      <p v-if="error" class="admin-error" role="alert">{{ error }}</p>
      <div class="actions">
        <span class="hint">Saving does not send an email.</span>
        <button v-if="changed && !conflict" type="button" class="admin-btn admin-btn-danger" @click="reset">Reset</button>
        <button v-if="conflict && !outdated" type="button" class="admin-btn admin-btn-primary" @click="emit('reload')">Reload inquiry</button>
        <button v-else-if="!outdated" type="submit" class="admin-btn admin-btn-primary" :aria-busy="busy" :disabled="!changed || busy">
          <AdminIcon name="check" :size="16" />{{ busy ? 'Saving…' : 'Save changes' }}
        </button>
      </div>
    </fieldset>
  </form>
</template>

<style scoped>
form.thread { --pad: clamp(18px,2vw,28px); display: flex; flex-direction: column; min-width: 0; width: 100%; max-width: none; margin: 0; padding: 0; gap: 0; background: white; color: #173427; font-size: 14px; overflow-wrap: anywhere; }
.thread .return { display: none; }
.conversation { padding: var(--pad); flex: 1; }
.meta,.subject,.contact,.contacts,.contacts > *,h3,.notes span,.notes small,.actions,.reply,.tag { display: flex; align-items: center; gap: 7px; }
.meta,.subject,.contact,.contacts,.actions { flex-wrap: wrap; }
.meta,.subject,.notes span { justify-content: space-between; }
.meta,.contacts,.person span,.hint { font-size: 12px; color: #607369; }
.subject { margin: 7px 0 20px; }
.thread h2,.thread h3 { color: #18382b; line-height: 1.3; font-weight: 660; margin: 0; }
.thread h2 { font-size: 21px; letter-spacing: -.025em; }
.thread h3 { font-size: 15px; margin: 0 0 14px; }
.thread h3 svg { color: #21734a; }
.tag { background: #e3f5ea; color: #096538; border-radius: 20px; padding: 5px 10px; font-size: 12px; font-weight: 600; }
.tag::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.tag.unread { background: #e9f2ff; color: #235ba1; }
.tag.in_progress { color: #795204; background: #fff1b6; }
.contact { gap: 11px; }
.avatar { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #e0f1e7; color: #116b44; font-weight: 650; }
.person { display: grid; gap: 2px; flex: 1 1 155px; min-width: 0; }
.person strong { font-size: 15px; font-weight: 650; }
.contact .reply { border: 1px solid #c7e0cf; background: #f4faf6; color: #05663b; text-decoration: none; padding: 8px 13px; border-radius: 9px; font-size: 13px; font-weight: 630; }
.contact .reply:hover { background: #e2f3e8; }
.contacts { margin: 14px 0; gap: 9px 20px; }
.contacts a { color: #116940; }
.contacts a:hover { text-decoration: underline; }
.thread .message { margin: 0; padding: 14px 16px; border-radius: 10px; background: #f5f8f6; white-space: pre-wrap; line-height: 1.6; font-size: 14px; max-height: 255px; overflow: auto; }
.handling { padding: 18px var(--pad) 20px; margin: 0; min-width: 0; border: 0; border-top: 1px solid var(--ag-line); }
.routing { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px; }
.handling label { display: grid; gap: 6px; font-size: 13px; color: #314c3e; font-weight: 600; min-width: 0; }
.handling :is(.admin-input,.admin-select,.admin-textarea) { min-width: 0; width: 100%; font-weight: 400; padding: 8px 10px; }
.handling .admin-input:disabled { opacity: .55; }
.notes { margin-top: 14px; }
.workflow-hint { margin: 8px 0 0; }
.notes small,.hint { font-size: 12px; font-weight: 400; color: #5e7468; }
.notes textarea { min-height: 74px; }
.actions { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--ag-line-soft); justify-content: end; }
.hint { margin-right: auto; }
@media(max-width:900px) {
  .thread .return { display: flex; gap: 6px; align-items: center; padding: 14px var(--pad); width: 100%; font-size: 13px; font-weight: 620; color: #096940; border-bottom: 1px solid #e1ebe4; }
}
@media(max-width:590px) {
  .routing { grid-template-columns: minmax(0,1fr); }
  .hint { width: 100%; margin-bottom: 5px; }
  .actions .admin-btn-primary { flex: 1; }
  .contact .reply { flex-basis: 100%; justify-content: center; }
  .thread h2 { font-size: 18px; }
}
</style>
