<script setup lang="ts">
import {
  builderLayout,
  catalogProducts,
  dealerList,
  newsCards,
  logo,
  slides,
} from '~/data/content'
import type { AdminUser } from '~/types/admin'
import { siteFocus } from '~/utils/siteFocus'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Content Studio | LEADS Agri' })

const { user, logout } = useSanctumAuth<AdminUser>()
const { index } = useAdminContent()

const activity = ref<{ key: string, label: string, updated: string }[]>([])

const labels: Record<string, string> = {
  builder: 'Homepage layout',
  studio: 'Site theme & pages',
  hero: 'Hero slides',
  homepage: 'Homepage blocks',
  crops: 'Crop solutions',
  tips: 'Kaagapay Tips',
  news: 'News & articles',
  products: 'Products',
  dealers: 'Dealers',
  footer: 'Footer',
}

const initials = computed(() => {
  const name = user.value?.name || 'Admin'
  return name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')
})

const stats = computed(() => [
  { label: 'Blocks', value: builderLayout.length },
  { label: 'Products', value: catalogProducts.length },
  { label: 'Dealers', value: dealerList.length },
  { label: 'Hero slides', value: slides.length },
])

const groups = computed(() => siteFocus.enabled ? [
  {
    title: 'Website content',
    description: 'Choose an area to update its content. Open Site Studio above to edit layouts and shared styles.',
    items: [
      { title: 'Products', description: 'Edit product details, categories, and labels.', to: '/admin/products', icon: 'package', meta: `${catalogProducts.length} products`, tone: 'lime' as const },
      { title: 'News', description: 'Manage news cards, images, and full articles.', to: '/admin/news', icon: 'news', meta: `${newsCards.length} stories`, tone: 'deep' as const },
      { title: 'Dealers / Where to Buy', description: 'Update the national directory and dealer addresses.', to: '/admin/dealers', icon: 'pin', meta: `${dealerList.length} dealers`, tone: 'green' as const },
      { title: 'About LEADS', description: 'Edit the company story, headings, and image.', to: '/admin/builder?view=about', icon: 'users', meta: 'About page', tone: 'deep' as const },
      { title: 'Real Farmers', description: 'Edit farmer stories, photos, and links.', to: '/admin/builder?view=home&section=farmers', icon: 'slides', meta: 'Homepage', tone: 'green' as const },
    ],
  },
] : [
  {
    title: 'Website studio',
    description: 'Every page, link, image, and color in one workspace.',
    items: [
      { title: 'Site Studio', description: 'Drag-and-drop homepage layout plus editors for every route.', to: '/admin/builder', icon: 'layout', meta: 'All pages', tone: 'green' as const },
      { title: 'Colors and Text', description: 'Colors, images, menu links, and text on all pages.', to: '/admin/builder?view=theme', icon: 'sparkle', meta: 'All pages', tone: 'deep' as const },
      { title: 'About LEADS', description: 'Edit the company story and artwork.', to: '/admin/builder?view=about', icon: 'users', meta: 'About page', tone: 'deep' as const },
      { title: 'Real Farmers', description: 'Edit farmer videos, titles, and photos.', to: '/admin/builder?view=home&section=farmers', icon: 'slides', meta: 'Homepage', tone: 'green' as const },
    ],
  },
  {
    title: 'Product catalog',
    description: 'The searchable agricultural catalog and dealer network.',
    items: [
      { title: 'Products', description: 'Crop solutions, product details, labels, and links.', to: '/admin/products', icon: 'package', meta: `${catalogProducts.length} products`, tone: 'lime' as const },
      { title: 'News', description: 'Edit news cards, images, and articles.', to: '/admin/news', icon: 'news', meta: 'Newsroom', tone: 'deep' as const },
      { title: 'Dealers', description: 'The national dealer directory used by Where to Buy.', to: '/admin/dealers', icon: 'pin', meta: `${dealerList.length} dealers`, tone: 'green' as const },
    ],
  },
  {
    title: 'Homepage and guides',
    description: 'Manage individual sections and the guidance visitors see.',
    items: [
      { title: 'Banners', description: 'Edit the main slideshow.', to: '/admin/hero', icon: 'slides', meta: 'Homepage', tone: 'green' as const },
      { title: 'Homepage', description: 'Update section copy and calls to action.', to: '/admin/homepage', icon: 'home', meta: 'Sections', tone: 'deep' as const },
      { title: 'Crop solutions', description: 'Edit crop cards and destinations.', to: '/admin/crops', icon: 'sprout', meta: 'Guides', tone: 'lime' as const },
      { title: 'Kaagapay Tips', description: 'Manage farming tips and images.', to: '/admin/tips', icon: 'bulb', meta: 'Guides', tone: 'green' as const },
      { title: 'Footer', description: 'Update quick links, text, and social media.', to: '/admin/footer', icon: 'footer', meta: 'All pages', tone: 'deep' as const },
      { title: 'Inbox', description: 'Review inquiries and newsletter signups.', to: '/admin/inbox', icon: 'mail', meta: 'Visitors', tone: 'green' as const },
    ],
  },
])

onMounted(async () => {
  try {
    const records = await index()
    const nextActivity: { key: string, label: string, updated: string }[] = []

    for (const record of records) {
      if (!record.updated_at || (siteFocus.enabled && !siteFocus.modules.includes(record.key))) continue
      nextActivity.push({
        key: record.key,
        label: labels[record.key] || record.key,
        updated: record.updated_at,
      })
    }

    activity.value = nextActivity.sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 5)
  }
  catch {
    // The dashboard still works without publishing metadata.
  }
})

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="admin-container">
    <header class="admin-topbar">
      <div class="admin-brandline">
        <img :src="logo" alt="LEADS Agri">
        <span class="admin-brand-badge">
          <AdminIcon name="sparkle" :size="12" />
          Content Studio
        </span>
      </div>

      <div class="admin-topbar-actions">
        <NuxtLink class="admin-btn admin-btn-ghost admin-btn-sm" to="/" target="_blank">
          View website
          <AdminIcon name="external" :size="14" />
        </NuxtLink>
        <NuxtLink class="admin-btn admin-btn-soft admin-btn-sm" to="/admin/archive">
          <AdminIcon name="archive" :size="15" /> Archive
        </NuxtLink>
        <NuxtLink v-if="user?.is_superadmin" class="admin-btn admin-btn-soft admin-btn-sm" to="/admin/backups">
          <AdminIcon name="database" :size="15" /> Backups
        </NuxtLink>
        <div class="admin-account">
          <span class="admin-avatar">{{ initials }}</span>
          <span class="admin-account-copy">
            <span class="admin-account-name">{{ user?.name }}</span>
            <span class="admin-account-role">{{ user?.is_superadmin ? 'Superadmin' : 'Administrator' }}</span>
          </span>
          <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Sign out" title="Sign out" @click="logout()">
            <AdminIcon name="logout" :size="16" />
          </button>
        </div>
      </div>
    </header>

    <section class="admin-hub-intro">
      <div class="admin-hero-card">
        <div class="admin-eyebrow">
          <AdminIcon name="shield" :size="13" />
          Publishing dashboard
        </div>
        <h1>Welcome back.</h1>
        <p>
          Pick a module to update the website. Everything you publish here is reflected on the public pages
          without rebuilding the site.
        </p>
        <div class="admin-hero-actions">
          <NuxtLink class="admin-btn admin-btn-soft" to="/">
            <AdminIcon name="external" :size="15" />
            Open live site
          </NuxtLink>
          <NuxtLink class="admin-btn admin-btn-ghost" to="/admin/builder">
            <AdminIcon name="layout" :size="15" />
            Open Site Studio
          </NuxtLink>
        </div>
      </div>

      <div class="admin-stat-grid">
        <div v-for="stat in stats" :key="stat.label" class="admin-stat-card">
          <strong>{{ stat.value }}</strong>
          <span>{{ stat.label }}</span>
        </div>
      </div>
    </section>

    <section v-for="group in groups" :key="group.title" class="admin-module-group">
      <div class="admin-group-heading">
        <div>
          <h2>{{ group.title }}</h2>
          <p>{{ group.description }}</p>
        </div>
      </div>
      <div class="admin-module-grid" :class="{ 'admin-focus-grid': siteFocus.enabled }">
        <AdminModuleCard
          v-for="item in group.items"
          :key="item.to"
          :title="item.title"
          :description="item.description"
          :to="item.to"
          :icon="item.icon"
          :meta="item.meta"
          :tone="item.tone"
        />
      </div>
    </section>

    <section class="admin-module-group">
      <div class="admin-grid-2" style="align-items: start;">
        <div class="admin-panel">
          <div class="admin-panel-head">
            <div>
              <h2>Recent publishing activity</h2>
              <p>Latest modules saved from the studio.</p>
            </div>
            <AdminIcon name="refresh" :size="16" style="color: #71906f;" />
          </div>
          <div class="admin-panel-body">
            <div v-if="activity.length" class="admin-recent">
              <div v-for="item in activity" :key="item.key" class="admin-recent-row">
                <strong>{{ item.label }}</strong>
                <span>{{ formatDate(item.updated) }}</span>
              </div>
            </div>
            <p v-else class="admin-help" style="margin: 0;">
              No published overrides yet. The website is currently using the bundled content defaults.
            </p>
          </div>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head">
            <div>
              <h2>Publishing checklist</h2>
              <p>A quick sanity check before going live.</p>
            </div>
            <AdminIcon name="check" :size="16" style="color: #3c9b5c;" />
          </div>
          <div class="admin-panel-body">
            <ul class="admin-help" style="display: grid; gap: 9px; margin: 0; padding-left: 18px;">
              <li>Preview the public page after editing a module.</li>
              <li>Keep product claims aligned with approved labels.</li>
              <li>Check dealer addresses against the approved list.</li>
              <li>Use short titles and button text that farmers can understand.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
@media (min-width: 1180px) {
  .admin-focus-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
}
@media (min-width: 940px) and (max-width: 1179px) {
  .admin-focus-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
