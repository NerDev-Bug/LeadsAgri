<script setup lang="ts">
import { footerContent, type FooterLink, type SocialLink } from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Footer | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const form = ref({
  about: footerContent.about,
  subscribe: footerContent.subscribe,
  quickLinks: JSON.parse(JSON.stringify(footerContent.quickLinks)) as FooterLink[],
  socials: JSON.parse(JSON.stringify(footerContent.socials)) as SocialLink[],
})
const destinations = useAdminDestinations()

const baseline = ref(JSON.stringify(form.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(form.value) !== baseline.value)

function addLink() {
  form.value.quickLinks.push({ label: 'New link', to: '/' })
}

function addSocial() {
  form.value.socials.push({ label: 'New channel', href: 'https://' })
}

function move<T>(items: T[], index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= items.length) return
  const [item] = items.splice(index, 1)
  if (item) items.splice(target, 0, item)
}

function removeLink(index: number) {
  const link = form.value.quickLinks[index]
  if (!link || !window.confirm(`Remove the “${link.label}” quick link?`)) return
  form.value.quickLinks.splice(index, 1)
}

function removeSocial(index: number) {
  const social = form.value.socials[index]
  if (!social || !window.confirm(`Remove the “${social.label}” social link?`)) return
  form.value.socials.splice(index, 1)
}

async function publish() {
  if (form.value.quickLinks.some(link => !link.label.trim() || !link.to.trim())) {
    push('Every quick link needs a label and a page.', 'error')
    return
  }
  if (form.value.socials.some(social => !social.label.trim() || !social.href.trim())) {
    push('Every social link needs a site name and a profile link.', 'error')
    return
  }

  try {
    await save('footer', form.value)
    baseline.value = JSON.stringify(form.value)
    savedAt.value = 'just now'
    push('Footer content published to the website.')
  }
  catch {
    push('Could not publish footer content. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Footer"
    description="Update the shared footer copy, quick links, and social channels that appear at the bottom of every page."
    icon="footer"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/#foot" target="_blank">
        View footer
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
    </template>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Brand copy</h2>
          <p>Short text shown in the footer brand and newsletter columns.</p>
        </div>
        <AdminIcon name="footer" :size="17" style="color: #71906f;" />
      </div>
      <div class="admin-panel-body">
        <div class="admin-form-section">
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">About LEADS Agri</span>
              <textarea v-model="form.about" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Newsletter blurb</span>
              <textarea v-model="form.subscribe" class="admin-textarea" />
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Quick links</h2>
          <p>Displayed in two columns in the footer.</p>
        </div>
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="addLink">
          <AdminIcon name="plus" :size="14" />
          Add link
        </button>
      </div>
      <div class="admin-panel-body">
        <div class="admin-repeat-list">
          <div v-for="(link, index) in form.quickLinks" :key="index" class="admin-grid-2" style="align-items: end;">
            <label class="admin-field">
              <span class="admin-label">Label</span>
              <input v-model="link.label" class="admin-input" type="text">
            </label>
            <div style="display: flex; gap: 7px; align-items: end;">
              <label class="admin-field" style="flex: 1;">
                <span class="admin-label">Page</span>
                <AdminDestinationSelect v-model="link.to" :destinations="destinations" />
              </label>
              <div class="admin-repeat-actions">
                <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move link up" :disabled="index === 0" @click="move(form.quickLinks, index, -1)">
                  <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
                </button>
                <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move link down" :disabled="index === form.quickLinks.length - 1" @click="move(form.quickLinks, index, 1)">
                  <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
                </button>
                <button class="admin-btn admin-btn-danger admin-btn-icon" type="button" aria-label="Remove link" @click="removeLink(index)">
                  <AdminIcon name="trash" :size="15" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="!form.quickLinks.length" class="admin-empty">
            No quick links yet.
          </div>
        </div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Social media links</h2>
          <p>Official LEADS Agri accounts linked from the footer.</p>
        </div>
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="addSocial">
          <AdminIcon name="plus" :size="14" />
          Add link
        </button>
      </div>
      <div class="admin-panel-body">
        <div class="admin-repeat-list">
          <div v-for="(social, index) in form.socials" :key="index" class="admin-grid-2" style="align-items: end;">
            <label class="admin-field">
              <span class="admin-label">Site name</span>
              <input v-model="social.label" class="admin-input" type="text" placeholder="Facebook">
            </label>
            <div style="display: flex; gap: 7px; align-items: end;">
              <label class="admin-field" style="flex: 1;">
                <span class="admin-label">Profile link</span>
                <input v-model="social.href" class="admin-input" type="url" placeholder="https://…">
              </label>
              <div class="admin-repeat-actions">
                <button class="admin-btn admin-btn-danger admin-btn-icon" type="button" aria-label="Remove social channel" @click="removeSocial(index)">
                  <AdminIcon name="trash" :size="15" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="!form.socials.length" class="admin-empty">
            No social channels yet.
          </div>
        </div>
      </div>
    </div>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish footer" @save="publish" />
  </AdminModuleShell>
</template>
