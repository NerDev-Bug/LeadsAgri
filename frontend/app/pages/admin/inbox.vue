<script setup lang="ts">
import { siteFocus } from '~/utils/siteFocus'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Inbox | LEADS Agri Admin' })

interface Message {
  id: number
  name?: string
  email: string
  topic?: string
  message?: string
  mobile?: string
  province?: string
  city?: string
  created_at: string
}

const client = useSanctumClient()
const tab = ref('inquiries')
const page = ref(1)
const busy = ref(false)
const error = ref('')
const result = ref<{ data: Message[], last_page: number, total: number }>()
async function load(type: string, number = 1) {
  busy.value = true
  error.value = ''
  tab.value = type
  page.value = number
  result.value = undefined
  try {
    result.value = await client('/api/admin/inbox/' + type, { query: { page: number } })
  }
  catch { error.value = 'Could not load the inbox. Please try again.' }
  finally { busy.value = false }
}
onMounted(() => { if (!siteFocus.enabled) load(tab.value) })
</script>

<template>
  <AdminModuleShell title="Inbox" description="Review website inquiries and newsletter subscriptions.">
    <template v-if="!siteFocus.enabled" #actions>
      <button v-for="type in ['inquiries', 'subscriptions']" :key="type" class="admin-btn"
        :class="type === tab ? 'admin-btn-primary' : 'admin-btn-soft'" :disabled="busy" @click="load(type)">
        {{ type === 'inquiries' ? 'Inquiries' : 'Subscriptions' }}
      </button>
    </template>
    <p v-if="siteFocus.enabled" class="admin-empty">Inquiries and subscriptions are disabled for this version of the website.</p>
    <div v-else class="admin-panel">
      <div v-if="!result?.data.length" class="admin-empty" role="status">{{ error || (busy ? 'Loading…' : 'No ' + tab + ' yet.') }}</div>
      <article v-for="item in result?.data" :key="item.id" class="admin-panel-body border-b border-[#dce8d9] text-sm [overflow-wrap:anywhere]">
        <strong v-if="item.name">{{ item.name }} · {{ item.topic }}</strong>
        <p><a class="underline" :href="'mailto:' + item.email">{{ item.email }}</a> · {{ item.created_at }}</p>
        <p v-if="item.mobile" class="admin-help">{{ item.mobile }} · {{ item.city }}, {{ item.province }}</p>
        <p v-if="item.message" class="mt-2 whitespace-pre-wrap">{{ item.message }}</p>
      </article>
      <div v-if="result && result.last_page > 1" class="admin-table-toolbar">
        <button class="admin-btn admin-btn-soft" :disabled="page === 1" @click="load(tab, page - 1)">Previous</button>
        Page {{ page }} of {{ result.last_page }}
        <button class="admin-btn admin-btn-soft" :disabled="page === result.last_page" @click="load(tab, page + 1)">Next</button>
      </div>
    </div>
  </AdminModuleShell>
</template>
