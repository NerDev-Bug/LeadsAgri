<script setup lang="ts">
import { footerContent, studio } from '~/data/content'
import { clone } from '~/utils/clone'
import { resolveInstances } from '~/workbench/components'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Navigation | LEADS Agri Content Studio' })

const { saveMany, saving } = useAdminContent()
const { push } = useAdminToast()
const form = ref(clone({ studio, footer: footerContent }) as { studio: typeof studio, footer: typeof footerContent })
const { dirty, savedAt, history, markPublished } = useModuleEdits(form, saving)
const runPublish = useAdminPublish(markPublished)
const destinations = useAdminDestinations(undefined, () => form.value.studio.pages)
const tab = ref('Main menu')
const query = ref('')
const known = computed(() => new Set(destinations.value.map(item => item.to)))
const links = computed(() => {
  const result: { name: string, key: string, record: Record<string, unknown>, url: string }[] = []
  function collect(record: Record<string, unknown>, name: string) {
    for (const [key, value] of Object.entries(record)) {
      if (typeof value === 'string' && value && (key.endsWith('To') || key === 'farmersCtaUrl')) {
        const label = key.replace(/([A-Z])/g, ' $1').replace(/ (To|Url)$/, '')
        result.push({ name: name + ' · ' + (record[key.replace(/To$/, 'Label')] || label), key, record, url: value })
      }
      if (Array.isArray(value)) {
        for (const [i, item] of value.entries()) {
          if (item && typeof item === 'object') collect(item, name + ' · ' + (item.title || i + 1))
        }
      }
    }
  }
  for (const [key, page] of Object.entries(form.value.studio.pages)) {
    const title = key === 'home' ? 'Homepage' : page.title || page.route
    if (page.ctaTo) result.push({ name: title + ' · ' + (page.ctaLabel || 'Button'), key: 'ctaTo', record: page as unknown as Record<string, unknown>, url: page.ctaTo })
    collect(page.fields, title)
    collect({ shapes: page.shapes }, title + ' · Shape')
    for (const block of page.structure) if (!block.sourceId) collect(block.props, title + ' · ' + (block.props.title || block.type))
  }
  return result
})
const shown = computed(() => links.value.filter(link => (link.name + ' ' + link.url).toLowerCase().includes(query.value.trim().toLowerCase())))
function unlisted(to: string) {
  return to.startsWith('/') && !known.value.has(to)
}

async function publish() {
  const { studio: settings, footer } = form.value
  const header = settings.header
  if ([...header.nav, ...footer.quickLinks].some(link => !link.label.trim() || !link.to.trim()) || !header.ctaLabel.trim() || !header.ctaTo) {
    push('Give every link a name and destination.', 'error')
    return
  }
  const changes: { key: string, value: unknown }[] = []
  resolveInstances(settings)
  if (JSON.stringify(settings) !== JSON.stringify(studio)) changes.push({ key: 'studio', value: settings })
  if (JSON.stringify(footer) !== JSON.stringify(footerContent)) changes.push({ key: 'footer', value: footer })
  if (!changes.length) return
  await runPublish(() => saveMany(changes), {
    success: 'Navigation published.',
    failure: 'Publishing failed. Your changes are still here.',
    conflict: 'Another editor published changes. Reload before editing again.',
  })
}
</script>

<template>
  <AdminModuleShell title="Navigation" description="Manage shared links and review the destinations used by page blocks." icon="link" :saving="saving">
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/admin/pages">All pages <AdminIcon name="layers" :size="16" /></NuxtLink>
    </template>
    <div class="link-columns">
      <div class="admin-panel">
        <div class="tabs">
          <button v-for="name in ['Main menu', 'Footer', 'Page links']" :key="name" :aria-pressed="tab === name" type="button" @click="tab = name">{{ name }}</button>
        </div>
        <div class="admin-panel-body">
          <div v-if="tab === 'Main menu'" class="admin-form-section">
            <AdminNavLinksEditor v-model="form.studio.header.nav" :destinations="destinations" />
            <div class="admin-grid-2">
              <label class="admin-field"><span class="admin-label">Button text</span><input v-model="form.studio.header.ctaLabel" class="admin-input"></label>
              <label class="admin-field"><span class="admin-label">Button link</span><AdminDestinationSelect v-model="form.studio.header.ctaTo" :destinations="destinations" /></label>
            </div>
          </div>
          <AdminNavLinksEditor v-else-if="tab === 'Footer'" v-model="form.footer.quickLinks" title="Footer links" :destinations="destinations" />
          <div v-else class="admin-form-section">
            <input v-model="query" class="admin-input" type="search" aria-label="Search page links" placeholder="Search by page, label or URL">
            <label v-for="(link, index) in shown" :key="index" class="admin-field">
              <span class="admin-label">{{ link.name }}</span>
              <AdminDestinationSelect :model-value="link.url" :destinations="destinations" @update:model-value="link.record[link.key] = $event" />
              <small :class="{ unlisted: unlisted(link.url) }">{{ link.url }} {{ unlisted(link.url) ? ' · Check this address' : '' }}</small>
            </label>
            <p v-if="!shown.length" class="admin-help">No matching page links.</p>
          </div>
        </div>
      </div>
      <aside class="admin-panel">
        <div class="admin-panel-head"><h2>Menu preview</h2><AdminIcon name="menu" :size="18" /></div>
        <div class="admin-panel-body">
          <div v-for="(link, index) in form.studio.header.nav" :key="index" class="link-summary">
            <strong>{{ link.label }}</strong>
            <small :class="{ unlisted: unlisted(link.to) }">{{ link.to }} {{ unlisted(link.to) ? ' · Check this address' : '' }}</small>
          </div>
          <strong class="button-preview">{{ form.studio.header.ctaLabel }}</strong>
          <p class="admin-help">Choose “Search or enter a URL…” in a destination list to find a section or link to another website.</p>
        </div>
      </aside>
    </div>
    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish navigation" @save="publish" />
  </AdminModuleShell>
</template>

<style scoped>
.link-columns { display: grid; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr); align-items: start; gap: 18px; overflow-wrap: anywhere; }
.tabs { display: flex; gap: 4px; padding: 10px; border-bottom: 1px solid var(--ag-line); }
.tabs button { padding: 9px clamp(6px, 1vw, 14px); font-size: 13px; font-weight: 600; color: var(--ag-muted); border-radius: 7px; }
.tabs button[aria-pressed=true], .button-preview { color: white; background: var(--ag-deep); }
.link-summary { display: grid; gap: 2px; font-size: 13px; margin-bottom: 10px; }
small { font-size: 12px; color: var(--ag-muted); }
small.unlisted { color: var(--ag-amber); }
.button-preview { display: inline-block; padding: 8px 16px; border-radius: 12px 0; font-size: 13px; margin: 6px 0; }
@media (max-width: 830px) { .link-columns { grid-template-columns: minmax(0, 1fr); } }
</style>
