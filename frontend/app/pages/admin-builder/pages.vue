<script setup lang="ts">
import { builderLayout, studio } from '~/data/content'
import { documentPages } from '~/workbench/document'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Pages | LEADS Agri Content Studio' })

const query = ref('')
const category = ref('All pages')
const pages = computed(() => documentPages(studio).map(file => ({
  blocks: file.key === 'home' ? builderLayout.length : studio.pages[file.key]!.structure.length,
  menu: studio.header.nav.some(link => link.to === file.route),
  ...file, title: file.name, url: file.route, type: file.custom ? 'Custom' : file.template ? 'Templates' : 'Site pages',
})))
const shown = computed(() => pages.value.filter(page =>
  (category.value === 'All pages' || category.value === page.type)
  && [page.title, page.url].join(' ').toLowerCase().includes(query.value.toLowerCase().trim())))
</script>

<template>
  <AdminModuleShell title="Pages" description="Open a page on the canvas or edit its fields. Templates apply to every record of that type.">
    <template #actions>
      <NuxtLink prefetch-on="interaction" class="admin-btn admin-btn-ghost" to="/admin-builder/navigation"><AdminIcon name="link" :size="16" /> Navigation</NuxtLink>
      <NuxtLink prefetch-on="interaction" class="admin-btn admin-btn-primary" to="/admin-builder?new=1"><AdminIcon name="plus" :size="16" /> New page</NuxtLink>
    </template>
    <div class="admin-panel">
      <div class="directory-head">
        <input v-model="query" class="admin-input" type="search" aria-label="Search pages" placeholder="Search by page or address">
        <select v-model="category" aria-label="Page type" class="admin-select">
          <option v-for="type in ['All pages', 'Site pages', 'Custom', 'Templates']" :key="type">{{ type }}</option>
        </select>
        <span role="status">{{ shown.length }} of {{ pages.length }}</span>
      </div>
      <div v-for="page in shown" :key="page.key" class="page-row">
        <span class="page-icon"><AdminIcon :name="page.key === 'home' ? 'home' : page.type === 'Templates' ? 'layers' : 'layout'" /></span>
        <div class="page-copy">
          <strong>{{ page.title }}</strong>
          <small v-if="page.type === 'Templates'">Shared template</small>
          <NuxtLink v-else :to="page.url" target="_blank">{{ page.url }} <AdminIcon name="external" :size="12" /></NuxtLink>
        </div>
        <span class="summary">{{ page.blocks }} {{ page.blocks === 1 ? 'block' : 'blocks' }} {{ page.menu ? ' · In menu' : '' }}</span>
        <div class="row-tools">
          <NuxtLink prefetch-on="interaction" :to="{ path: '/admin-builder', query: { view: page.key } }" class="admin-btn admin-btn-ghost admin-btn-sm" :aria-label="'Edit fields for ' + page.title">Fields</NuxtLink>
          <NuxtLink prefetch-on="interaction" :to="{ path: '/admin-builder', query: { page: page.key } }" class="admin-btn admin-btn-soft admin-btn-sm" :aria-label="'Design ' + page.title">Design <AdminIcon name="chevronRight" :size="15" /></NuxtLink>
        </div>
      </div>
      <p v-if="!shown.length" class="admin-panel-body">No matching pages. Try a different name or page type.</p>
    </div>
  </AdminModuleShell>
</template>

<style scoped>
.directory-head, .page-row, .row-tools { display: flex; align-items: center; gap: 12px; }
.directory-head, .page-row { padding: 14px 20px; font-size: 13px; }
.directory-head { flex-wrap: wrap; color: var(--ag-muted); }
.directory-head input { width: min(100%, 400px); }
.directory-head select { width: 152px; }
.directory-head span { margin-left: auto; }
.page-row { border-top: 1px solid var(--ag-line); }
.page-row:hover { background: #f8fbf8; }
.page-icon { padding: 10px; background: #eff6ed; border-radius: 10px; color: var(--ag-green); }
.page-copy { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.page-copy strong { display: block; font-size: 14px; }
.page-copy a, .summary, small { font-size: 12px; color: var(--ag-muted); }
.page-copy a:hover { text-decoration: underline; color: var(--ag-green); }
.page-copy svg { display: inline; vertical-align: middle; }
.row-tools { gap: 6px; }
@media (max-width: 730px) {
  .summary { display: none; }
  .page-row { flex-wrap: wrap; padding: 14px; }
  .page-copy { min-width: 125px; }
  .row-tools { margin-left: auto; }
}
</style>
