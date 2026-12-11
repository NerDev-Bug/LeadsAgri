<script setup lang="ts">
import { studio } from '~/data/content'

const route = useRoute()
const siteRoot = ref<HTMLElement | null>(null)

const themeStyle = computed(() => ({
  '--leads-primary': studio.theme.primary,
  '--leads-primary-dark': studio.theme.primaryDark,
  '--leads-deep': studio.theme.deep,
  '--leads-accent': studio.theme.accent,
  '--leads-soft': studio.theme.soft,
  '--leads-page-bg': studio.theme.pageBackground,
  '--leads-heading': studio.theme.heading,
  '--leads-body': studio.theme.body,
  '--leads-font-body': studio.theme.bodyFont || 'Arial, Helvetica, sans-serif',
  '--leads-font-heading': studio.theme.headingFont || studio.theme.bodyFont || 'Arial, Helvetica, sans-serif',
  '--leads-body-size': `${studio.theme.bodySize}px`,
  '--leads-small-size': `${studio.theme.smallSize}px`,
  '--leads-button-size': `${studio.theme.buttonSize}px`,
  '--leads-h1-size': `${studio.theme.h1Size}px`,
  '--leads-h2-size': `${studio.theme.h2Size}px`,
  '--leads-h3-size': `${studio.theme.h3Size}px`,
  '--leads-heading-weight': String(studio.theme.headingWeight),
  '--leads-line-height': String(studio.theme.lineHeight),
}))

const typeSizeCustom = computed(() =>
  studio.theme.bodySize !== 16
  || studio.theme.smallSize !== 13
  || studio.theme.buttonSize !== 15
  || studio.theme.h1Size !== 48
  || studio.theme.h2Size !== 38
  || studio.theme.h3Size !== 22
  || studio.theme.headingWeight !== 800
  || studio.theme.lineHeight !== 1.6,
)

// The Site Studio draft is applied after hydration, so sync the size class and
// CSS variables imperatively. This keeps the live preview accurate without SSR
// hydration mismatches leaving stale inline styles on the page.
watchEffect(() => {
  const element = siteRoot.value
  if (!element) return

  element.classList.toggle('type-size-custom', typeSizeCustom.value)
  for (const [property, value] of Object.entries(themeStyle.value)) {
    element.style.setProperty(property, String(value))
  }
})

function cssAttribute(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

const textStyleSheet = computed(() => {
  const rules: string[] = []

  for (const [key, style] of Object.entries(studio.textStyles)) {
    const [scopeType, scopeName, ...pathParts] = key.split('::')
    if (!scopeName) continue

    const path = pathParts.join('::')
    const scope = scopeType === 'global'
      ? `[data-studio-global="${cssAttribute(scopeName)}"]`
      : `[data-studio-block="${cssAttribute(scopeName)}"]`
    const declarations: string[] = []

    if (style.fontFamily) declarations.push(`font-family: ${style.fontFamily} !important`)
    if (Number.isFinite(style.fontSize)) declarations.push(`font-size: ${style.fontSize}px !important`)
    if (Number.isFinite(style.fontWeight)) declarations.push(`font-weight: ${style.fontWeight} !important`)
    if (Number.isFinite(style.lineHeight)) declarations.push(`line-height: ${style.lineHeight} !important`)

    if (declarations.length) {
      rules.push(`${scope}${path ? ` > ${path}` : ''} { ${declarations.join('; ')}; }`)
    }
  }

  return rules.join('\n')
})

const isPreviewFrame = computed(() => route.query.studioPreview === '1')
</script>

<template>
  <div
    ref="siteRoot"
    class="leads-site min-h-screen"
    :class="{ 'type-size-custom': typeSizeCustom && !isPreviewFrame }"
    :style="themeStyle"
  >
    <component :is="'style'" v-if="textStyleSheet" v-text="textStyleSheet" />
    <SiteHeader />
    <main id="app">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
