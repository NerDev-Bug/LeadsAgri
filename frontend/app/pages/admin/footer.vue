<script setup lang="ts">
import { footerContent, type FooterLink, type SocialLink } from '~/data/content'
import { clone } from '~/utils/clone'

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
  quickLinks: clone(footerContent.quickLinks) as FooterLink[],
  socials: clone(footerContent.socials) as SocialLink[],
})
const destinations = useAdminDestinations()

const { dirty, savedAt, history, markPublished } = useModuleEdits(form, saving)
const runPublish = useAdminPublish(markPublished)

async function publish() {
  if (form.value.quickLinks.some(link => !link.label.trim() || !link.to.trim())) {
    push('Every quick link needs a label and a page.', 'error')
    return
  }
  if (form.value.socials.some(social => !social.label.trim() || !social.href.trim())) {
    push('Every social link needs a site name and a profile link.', 'error')
    return
  }

  await runPublish(() => save('footer', form.value), {
    success: 'Footer content published to the website.',
    failure: 'Could not publish footer content. Please try again.',
  })
}
</script>

<template>
  <AdminModuleShell
    :saving="saving"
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
          <p>Update the company information shown below the footer logo.</p>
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

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish footer" @save="publish" />
  </AdminModuleShell>
</template>
