<script setup lang="ts">
import { asset, tips, type CardItem } from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Kaagapay Tips | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const items = ref<CardItem[]>(JSON.parse(JSON.stringify(tips)))
const baseline = ref(JSON.stringify(items.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(items.value) !== baseline.value)

function addTip() {
  const number = items.value.length + 1
  items.value.push({
    title: 'New farming tip',
    text: 'Add a short, practical description for this tip.',
    to: `/kaagapay-tips/new-tip-${number}`,
    image: asset('Weeds, Pests & Diseases') || '/leads/weeds-pests-diseases.webp',
  })
}

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const [item] = items.value.splice(index, 1)
  if (item) items.value.splice(target, 0, item)
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(`Remove “${item.title || 'this tip'}” from the tips section?`)) return
  items.value.splice(index, 1)
}

async function publish() {
  const paths = items.value.map(item => item.to.trim())
  if (paths.some(path => !path.startsWith('/kaagapay-tips/'))) {
    push('Every tip destination must start with /kaagapay-tips/.', 'error')
    return
  }
  if (new Set(paths).size !== paths.length) {
    push('Two tips are using the same destination. Give each tip a unique link.', 'error')
    return
  }

  try {
    await save('tips', items.value)
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('Kaagapay Tips cards published to the website.')
  }
  catch {
    push('Could not publish tips. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Kaagapay Tips"
    description="Manage the practical knowledge cards on the homepage and knowledge center. Each card links to its own tip page."
    icon="bulb"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/kaagapay-tips" target="_blank">
        View tips page
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" @click="addTip">
        <AdminIcon name="plus" :size="15" />
        Add tip
      </button>
    </template>

    <div class="admin-repeat-list">
      <article v-for="(item, index) in items" :key="index" class="admin-repeat-card">
        <header class="admin-repeat-head">
          <div class="admin-repeat-title">
            <span class="admin-order-badge">{{ index + 1 }}</span>
            <strong>{{ item.title || 'Untitled tip' }}</strong>
            <span class="admin-repeat-meta">{{ item.to }}</span>
          </div>
          <div class="admin-repeat-actions">
            <NuxtLink class="admin-btn admin-btn-ghost admin-btn-icon" :to="item.to" target="_blank" aria-label="Open tip page">
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move tip up" :disabled="index === 0" @click="move(index, -1)">
              <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move tip down" :disabled="index === items.length - 1" @click="move(index, 1)">
              <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-danger admin-btn-icon" type="button" aria-label="Remove tip" @click="remove(index)">
              <AdminIcon name="trash" :size="15" />
            </button>
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <label class="admin-field">
              <span class="admin-label">Topic title</span>
              <input v-model="item.title" class="admin-input" type="text" placeholder="Weeds, Pests & Diseases">
            </label>

            <label class="admin-field">
              <span class="admin-label">Short description</span>
              <textarea v-model="item.text" class="admin-textarea" placeholder="What will a farmer learn from this tip?" />
            </label>

            <label class="admin-field">
              <span class="admin-label">Tip page link</span>
              <input v-model="item.to" class="admin-input" type="text" placeholder="/kaagapay-tips/weeds-pests-diseases">
              <span class="admin-help">The final part becomes the page address. Keep it short and unique.</span>
            </label>
          </div>

          <AdminImageField v-model="item.image" label="Tip image" />
        </div>
      </article>

      <div v-if="!items.length" class="admin-empty">
        No tips yet. Add the first tip card.
      </div>
    </div>

    <button class="admin-btn admin-btn-ghost" type="button" style="margin-top: 14px;" @click="addTip">
      <AdminIcon name="plus" :size="15" />
      Add another tip
    </button>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish tips" @save="publish" />
  </AdminModuleShell>
</template>
