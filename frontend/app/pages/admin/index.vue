<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Dashboard · LEADS Agri' })

const { catalog, tools } = useAdminModules()
</script>

<template>
  <AdminWorkspace>
    <main class="overview">
      <h2>Manage content</h2>
      <div class="catalog-links">
        <NuxtLink prefetch-on="interaction" v-for="item in catalog" :key="item.to" :to="item.to" class="catalog-link">
          <span class="tile-symbol"><AdminIcon :name="item.icon" :size="19" /></span>
          <span class="tile-data">{{ item.title }}<strong>{{ item.count }}</strong><small>{{ item.description }}</small></span>
          <AdminIcon name="chevronRight" :size="16" />
        </NuxtLink>
      </div>

      <h2>Messages and archive</h2>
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
.overview > h2:first-child { margin-top: 0; }
.tile-data { font-size: 15px; font-weight: 600; }
.tile-data small { display: block; line-height: 1.4; font-size: 12px; font-weight: 400; }
.catalog-links { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 16px; }
.catalog-link,.tool-link { display: flex; align-items: center; gap: 15px; padding: 20px; color: #56695e; }
.catalog-link,.tool-links { border: 1px solid #dfe7e1; border-radius: 12px; }
.tile-symbol { display: grid; place-items: center; flex: none; width: 40px; height: 40px; background: #e8f5ec; color: #00683c; border-radius: 10px; }
.catalog-link:nth-child(2) .tile-symbol { background: #fff4cf; color: #805809; }
.catalog-link:nth-child(3) .tile-symbol { background: #eff5de; color: #4b661c; }
.catalog-link > svg,.tool-link > svg:last-child { margin-left: auto; color: #68776e; }
.catalog-link strong { display: block; font-size: 28px; margin: 3px 0 6px; line-height: 1.25; font-weight: 650; color: #182e22; }
.tool-links { overflow: hidden; }
.tool-link { padding-block: 15px; }
.tool-link + .tool-link { border-top: 1px solid #e5ebe7; }
.tool-link strong { display: block; font-size: 14px; font-weight: 600; color: #1d3126; margin-bottom: 2px; }
.tool-link svg,.catalog-link svg { flex-shrink: 0; }
.catalog-link:hover,.tool-link:hover { background: #f5f9f6; }
.overview a:focus-visible { outline: 2px solid #08733e; outline-offset: -3px; }
@media(max-width:900px) {
  .catalog-links { grid-template-columns: 1fr; gap: 8px; }
  .catalog-link,.tool-link { padding: 14px; gap: 12px; }
  .tile-data { display: grid; grid-template-columns: 1fr auto; flex: 1; gap: 2px 10px; }
  .catalog-link strong { grid-row: 1 / 3; grid-column: 2; font-size: 20px; align-self: center; margin: 0; }
  .tile-symbol { width: 32px; height: 32px; }
}
</style>
