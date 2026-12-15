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
            <AdminFooterFields v-model="form" group="text" :destinations="destinations" />
          </div>
        </div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-body">
        <div class="admin-form-section">
          <AdminFooterFields v-model="form" group="links" :destinations="destinations" />
        </div>
      </div>
    </div>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish footer" @save="publish" />
  </AdminModuleShell>
</template>
