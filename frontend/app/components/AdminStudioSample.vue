<script setup lang="ts">
defineProps<{ item: { type: string, icon: string, label: string } }>()
</script>

<template>
  <button class="studio-sample" type="button">
    <span class="studio-example" :class="item.type" aria-hidden="true">
      <template v-if="['pageHeading', 'richText', 'ctaBand', 'imageBanner'].includes(item.type)">
        <span v-if="item.type !== 'imageBanner'"><i /><i /><i /></span>
        <img v-if="item.type === 'imageBanner'" src="/leads/banner-1.webp" alt="" draggable="false">
        <img v-if="item.type === 'richText'" src="/leads/rice.webp" alt="" draggable="false">
        <b v-if="item.type === 'ctaBand'" />
      </template>
      <b v-else-if="item.type === 'button'">Explore</b>
      <u v-else-if="item.type === 'textLink'">Learn more</u>
      <template v-else-if="item.type === 'carousel'">
        <AdminIcon name="chevronLeft" :size="13" /><img src="/leads/rice.webp" alt="" draggable="false"><AdminIcon name="chevronRight" :size="13" />
      </template>
      <AdminIcon v-else :name="item.icon" :size="24" />
    </span>
    {{ item.label }}
  </button>
</template>

<style scoped>
.studio-sample { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 6px 6px 8px; border: 1px solid #dce6e0; border-radius: 9px; color: #243f33; font-size: 12px; font-weight: 600; }
.studio-sample[draggable=true] { cursor: grab; }
.studio-sample:hover { border-color: #6bb68e; background: #f7fcf9; }
.studio-sample[aria-pressed=true] { border-color: #0a794f; box-shadow: 0 0 0 1px #0a794f; color: #076440; background: #f2fcf5; }
.studio-example { display: flex; width: 100%; height: 52px; gap: 8px; background: #e8f2ec; color: #098151; border-radius: 5px; align-items: center; justify-content: center; overflow: hidden; }
.studio-example span { width: 42%; }
.studio-example i { display: block; height: 3px; background: currentColor; opacity: .4; margin: 3px 0; border-radius: 3px; }
.studio-example i:first-child { height: 6px; width: 68%; opacity: 1; }
.studio-example i:last-child { width: 85%; }
.studio-example img { width: 38%; height: 75%; object-fit: cover; border-radius: 4px; }
.studio-example.imageBanner img { width: 100%; height: 100%; }
.studio-example.ctaBand { color: white; background: #08734f; }
.studio-example.button b { color: white; font-size: 10px; border-radius: 6px; padding: 5px 10px; background: #08734f; }
.studio-example.ctaBand b { width: 27%; height: 12px; border-radius: 4px; background: white; }
</style>
