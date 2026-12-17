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

function uniqueTipPath() {
  let number = items.value.length + 1
  let path = `/kaagapay-tips/new-tip-${number}`
  while (items.value.some(item => item.to === path)) {
    number += 1
    path = `/kaagapay-tips/new-tip-${number}`
  }
  return path
}

function addTip() {
  items.value.push({
    title: 'New farming tip',
    text: 'Add a short, practical description for this tip.',
    to: uniqueTipPath(),
    image: asset('Weeds, Pests & Diseases') || '/leads/weeds-pests-diseases.webp',
  })
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(`Archive “${item.title || 'this tip'}” when you publish?`)) return
  items.value.splice(index, 1)
}

async function publish() {
  const paths = items.value.map(item => item.to.trim())
  if (paths.some(path => !path.startsWith('/kaagapay-tips/'))) {
    push('Every tip needs a page. Add the tip again.', 'error')
    return
  }
  if (new Set(paths).size !== paths.length) {
    push('Two tips use the same page. Add the tip again.', 'error')
    return
  }

  try {
    await save('tips', items.value)
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('Kaagapay Tips cards published to the website.')
  }
  catch (error) {
    push((error as { data?: { message?: string } }).data?.message || 'Could not publish tips. Please try again.', 'error')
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
          </div>
          <div class="admin-repeat-actions">
            <NuxtLink class="admin-btn admin-btn-ghost admin-btn-icon" :to="item.to" target="_blank" aria-label="Open tip page">
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <AdminListActions v-model="items" :index="index" label="tip" removable @remove="remove(index)" />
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
