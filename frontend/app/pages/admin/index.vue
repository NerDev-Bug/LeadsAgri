<script setup lang="ts">
import { studio } from '~/data/content'
import { isDetailPage } from '~/composables/useAdminDestinations'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Dashboard · LEADS Agri' })

const { catalog, tools } = useAdminModules()
const counts = computed(() => {
  const keys = Object.keys(studio.pages)
  const templates = keys.filter(isDetailPage).length
  return { pages: keys.length - templates, templates }
})
</script>

<template>
  <AdminWorkspace>
    <main class="overview">
      <div class="site-banner">
        <img src="/leads/banner-1.webp" alt="" />
        <div class="site-info">
          <h2>LEADS Agri website</h2>
          <p>{{ counts.pages }} pages <span>·</span> {{ counts.templates }} templates</p>
          <NuxtLink prefetch-on="interaction" to="/admin/builder" class="open-editor"><AdminIcon name="layout" :size="16" />Open site editor</NuxtLink>
        </div>
      </div>

      <h2>Content overview</h2>
      <div class="catalog-links">
        <NuxtLink prefetch-on="interaction" v-for="item in catalog" :key="item.to" :to="item.to" class="catalog-link">
          <span class="tile-symbol"><AdminIcon :name="item.icon" :size="19" /></span>
          <span class="tile-data">{{ item.title }}<strong>{{ item.count }}</strong></span>
          <AdminIcon name="chevronRight" :size="16" />
        </NuxtLink>
      </div>

      <h2>Site management</h2>
      <div class="tool-links">
        <NuxtLink prefetch-on="interaction" v-for="item in tools" :key="item.to" :to="item.to" class="tool-link">
          <AdminIcon :name="item.icon" :size="18" />
          <span><strong>{{ item.title }}</strong>{{ item.description }}</span>
          <AdminIcon name="chevronRight" :size="16" />
        </NuxtLink>
      </div>
    </main>
  </AdminWorkspace>
</template>

<style scoped>
main.overview { margin-inline: auto; padding: clamp(24px,3vw,46px) clamp(18px,4vw,66px) 46px; max-width: 1240px; }
.overview h2 { color: #172c21; margin: 0; letter-spacing: -.035em; font-weight: 650; line-height: 1.25; }
.overview > h2 { margin: 30px 0 13px; font-size: 17px; letter-spacing: -.02em; }
.site-banner { overflow: hidden; position: relative; isolation: isolate; border-radius: 14px; background: #e8f3e9; }
.site-banner img,.site-banner::after { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.site-banner img { object-fit: cover; object-position: 77% 44%; }
.site-banner::after { content: ''; background: linear-gradient(90deg,#ecf6ed 0%,#ecf6edf5 21%,#ecf6ed00 52%); }
.site-info { padding: clamp(24px,3.4vw,44px); }
.site-info h2 { font-size: clamp(22px,2.1vw,30px); color: #003f2b; }
.site-info p { color: #3c5748; font-size: 14px; margin: 6px 0 23px; }
.site-info p span { margin: 0 5px; }
.open-editor { display: inline-flex; align-items: center; gap: 9px; min-height: 40px; padding: 0 16px; background: #066b43; color: white; font-weight: 600; border-radius: 8px; }
.open-editor:hover { background: #004c33; }
.catalog-links { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 16px; }
.catalog-link,.tool-link { display: flex; align-items: center; gap: 15px; padding: 20px; color: #56695e; }
.catalog-link,.tool-links { border: 1px solid #dfe7e1; border-radius: 12px; }
.tile-symbol { display: grid; place-items: center; flex: none; width: 40px; height: 40px; background: #e8f5ec; color: #00683c; border-radius: 10px; }
.catalog-link:nth-child(2) .tile-symbol { background: #fff4cf; color: #805809; }
.catalog-link:nth-child(3) .tile-symbol { background: #eff5de; color: #4b661c; }
.catalog-link > svg,.tool-link > svg:last-child { margin-left: auto; color: #68776e; }
.catalog-link strong { display: block; font-size: 23px; line-height: 1.25; font-weight: 650; color: #182e22; }
.tool-links { overflow: hidden; }
.tool-link { padding-block: 15px; }
.tool-link + .tool-link { border-top: 1px solid #e5ebe7; }
.tool-link strong { display: block; font-size: 14px; font-weight: 600; color: #1d3126; margin-bottom: 2px; }
.tool-link svg,.catalog-link svg { flex-shrink: 0; }
.catalog-link:hover,.tool-link:hover { background: #f5f9f6; }
.overview a:focus-visible { outline: 2px solid #08733e; outline-offset: -3px; }
.overview .open-editor:focus-visible { outline-color: white; }
@media(max-width:740px) {
  .catalog-links { grid-template-columns: 1fr; gap: 8px; }
  .catalog-link,.tool-link { padding: 14px; gap: 12px; }
  .tile-data { display: flex; align-items: center; flex: 1; justify-content: space-between; }
  .catalog-link strong { font-size: 18px; }
  .tile-symbol { width: 32px; height: 32px; }
  .site-banner::after { background: linear-gradient(90deg,#ecf6ed 0%,#ecf6edf5 27%,#ecf6ed00 64%); }
}
@media(max-width:560px) {
  .overview > h2 { margin-top: 24px; }
  .site-banner img { position: static; display: block; height: auto; aspect-ratio: 2.8; }
  .site-banner::after { display: none; }
  .site-info { padding: 17px 18px 19px; }
  .site-info p { margin: 3px 0 14px; font-size: 13px; }
  .open-editor { width: 100%; justify-content: center; }
}
</style>
