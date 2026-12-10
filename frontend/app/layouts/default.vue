<script setup lang="ts">
import { studio } from '~/data/content'

const themeStyle = computed(() => ({
  '--leads-primary': studio.theme.primary,
  '--leads-primary-dark': studio.theme.primaryDark,
  '--leads-deep': studio.theme.deep,
  '--leads-accent': studio.theme.accent,
  '--leads-soft': studio.theme.soft,
  '--leads-page-bg': studio.theme.pageBackground,
  '--leads-heading': studio.theme.heading,
  '--leads-body': studio.theme.body,
}))
</script>

<template>
  <div class="leads-site min-h-screen" :style="themeStyle">
    <SiteHeader />
    <main id="app">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
