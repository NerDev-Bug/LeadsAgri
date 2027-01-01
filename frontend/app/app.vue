<script setup lang="ts">
const appName = 'Leads Agri'
const route = useRoute()
const adminArea = computed(() => isAdminRoute(route.path))
const adminPage = computed(() => adminArea.value || /^\/admin-builder(?:\/|$)/.test(route.path))
useHead({
  htmlAttrs: { class: () => adminArea.value ? 'admin-area' : undefined },
  titleTemplate: title => title && title !== appName ? `${title} | ${appName}` : appName,
  meta: [
    { name: 'application-name', content: appName },
    { name: 'apple-mobile-web-app-title', content: appName },
    { property: 'og:site_name', content: appName },
  ],
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator v-if="adminArea" color="#08733e" :height="2" :throttle="150" :hide-delay="120" />
  <NuxtLayout>
    <NuxtPage :transition="adminArea ? false : { name: 'page', mode: 'out-in' }" />
  </NuxtLayout>
  <ClientOnly>
    <LazyAdminToasts v-if="adminPage" />
  </ClientOnly>
</template>
