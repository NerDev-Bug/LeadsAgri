<script setup lang="ts">
defineProps<{ compact?: boolean, unread?: number }>()
const emit = defineEmits<{ choose: [] }>()
const { destinations, activeModule } = useAdminModules()
const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const menuId = useId()
</script>

<template>
  <nav class="module-grid" :class="{ compact }" aria-label="Admin modules">
    <NuxtLink v-for="item in destinations" :key="item.to" :to="item.to" prefetch-on="interaction"
      class="module-card" :class="item.icon" :data-module="item.icon" :aria-label="item.title"
      :aria-describedby="`${menuId}-${item.icon}`"
      :aria-current="activeModule?.to === item.to ? (path === item.to ? 'page' : 'location') : undefined"
      @click="emit('choose')">
      <span class="module-icon"><AdminIcon :name="item.icon" :size="25" /></span>
      <span class="module-copy">
        <span class="module-name">{{ item.title }}</span>
        <span :id="`${menuId}-${item.icon}`" class="module-details">
          <span v-if="!compact && item.count !== undefined" class="count">{{ item.count }}</span>
          <span v-else-if="item.to === '/admin/inbox' && unread !== undefined" class="count" :class="{ unread }">{{ unread }} unread</span>
          <span class="description">{{ item.description }}</span>
        </span>
      </span>
      <AdminIcon v-if="activeModule?.to === item.to" class="status" name="check" :size="18" />
      <AdminIcon v-else class="open" name="chevronRight" :size="18" />
    </NuxtLink>
  </nav>
</template>

<style scoped>
.module-grid {
  display: grid;
  align-items: stretch;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(10px, 1.2vw, 16px);
}
.module-card {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  align-content: start;
  gap: 16px 10px;
  padding: clamp(14px, 1.45vw, 20px);
  text-align: left;
  white-space: normal;
  border-radius: 16px;
  color: #173427;
  background: #fff;
  border: 1px solid var(--ag-line);
  box-shadow: var(--ag-shadow);
  transition: border-color .15s, box-shadow .15s, transform .15s ease-out;
}
@media (hover:hover) and (pointer:fine) {
  .module-card:hover { border-color: #80af92; box-shadow: 0 6px 16px #17382713; }
  .module-card:hover .open { color: var(--ag-green); }
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
  .module-card:hover:not(:active) { transform: translateY(-2px); }
  .open { transition: color .15s, transform .15s ease-out; }
  .module-card:hover .open { transform: translateX(2px); }
}
.module-card:focus-visible { outline: 3px solid var(--ag-green); outline-offset: 2px; }
.module-card[aria-current] { border-color: var(--ag-green); background: #f3faf5; box-shadow: inset 0 0 0 1px var(--ag-green); }
.module-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 13px;
  color: var(--accent);
  background: var(--tint);
}
.module-copy { min-width: 0; grid-column: 1/-1; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.module-name { font-size: 18px; font-weight: 650; letter-spacing: -.025em; line-height: 1.3; }
.module-details { display: contents; }
.count {
  padding: 3px 8px;
  border-radius: 20px;
  font-size: 12px;
  line-height: 1.25;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #51655b;
  background: #eff4f1;
}
.unread { color: var(--accent); background: var(--tint); }
.description { flex-basis: 100%; color: #53685d; font-size: 14px; line-height: 1.45; text-wrap: balance; }
.open,.status { grid-column: 2; grid-row: 1; color: #72857b; }
.status { padding: 3px; width: 21px; height: 21px; border-radius: 50%; color: #fff; background: var(--ag-green); }
.compact { gap: 12px; }
.compact .module-card { padding: 14px; border-radius: 13px; box-shadow: none; }
.compact .module-name { font-size: 16px; }
.compact .description { font-size: 13px; }
@media (max-width: 939px) {
  .module-grid { grid-template-columns: minmax(0, 1fr); grid-auto-rows: 1fr; gap: 9px; }
  .module-grid .module-card {
    grid-template-columns: auto minmax(0, 1fr) 21px;
    align-content: center;
    padding: 13px 16px;
    border-radius: 13px;
    gap: 12px;
  }
  .module-icon { width: 42px; height: 42px; border-radius: 12px; }
  .module-icon svg { width: 23px; height: 23px; }
  .module-copy { grid-column: 2; row-gap: 3px; }
  .module-name { font-size: 17px; }
  .description { font-size: 13px; line-height: 1.4; text-wrap: pretty; }
  .open,.status { grid-column: 3; justify-self: center; }
}
@media (max-width: 440px) {
  .module-grid .module-card { padding: 11px 10px; gap: 10px; }
  .module-icon { width: 38px; height: 38px; border-radius: 11px; }
  .module-name { font-size: 16px; }
}
</style>
