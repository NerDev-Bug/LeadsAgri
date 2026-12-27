<script setup lang="ts">
import { studio } from '~/data/content'

const open = ref(false)
const route = useRoute()

const navLinks = computed(() => studio.header.nav)
const logoUrl = computed(() => studio.header.logo)
const ctaLabel = computed(() => studio.header.ctaLabel)
const ctaTo = computed(() => studio.header.ctaTo)

const linkBaseClass = 'relative transition-colors duration-200 max-[1100px]:mx-[5%] max-[1100px]:w-auto max-[1100px]:rounded-lg max-[1100px]:bg-transparent max-[1100px]:px-1 max-[1100px]:py-[13px] max-[1100px]:after:hidden after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-[#79a52e] after:transition-transform after:duration-200 hover:after:scale-x-100'
const linkClass = `${linkBaseClass} max-[1100px]:text-[#07562f]`
const activeLinkClass = `${linkBaseClass} font-semibold text-[#08733e] after:scale-x-100 after:bg-[#08733e] max-[1100px]:text-[#08733e]`
const buyClass = 'header-cta inline-flex items-center justify-center gap-2 rounded-tl-[18px] rounded-tr-none rounded-bl-none rounded-br-[18px] px-5 py-3 text-[15px] font-semibold text-white transition-colors duration-200 max-[1100px]:mx-[5%] max-[1100px]:mt-2 max-[1100px]:w-auto max-[1100px]:justify-start max-[1100px]:px-3 max-[1100px]:py-[13px] max-[1100px]:text-center max-[1100px]:text-white'

function isActive(to: string) {
  const [path, hash] = to.split('#')

  if (hash) return route.path === path && route.hash === `#${hash}`
  if (path === '/') return route.path === '/' && !route.hash

  return route.path === path || route.path.startsWith(`${path}/`)
}

function close() {
  open.value = false
}

watch(() => route.fullPath, close)

watch(open, (isOpen) => {
  if (import.meta.client) {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  }
})

onUnmounted(() => {
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <header
    class="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 px-[4%] py-3 shadow-[0_2px_18px_#004c3312] backdrop-blur-md transition-[box-shadow,background-color] duration-300"
    data-studio-global="header"
    :style="{ backgroundColor: studio.theme.headerBackground }"
  >
    <NuxtLink class="group brand" to="/" @click="close">
      <img class="transition duration-300 group-hover:scale-105 max-[860px]:w-[148px]" :src="logoUrl" alt="LEADS Agri">
    </NuxtLink>
    <button
      class="mobile hidden size-11 items-center justify-center rounded-[10px] bg-[#e7f3e2] p-0 text-[#07562f] max-[1100px]:flex"
      type="button"
      :aria-expanded="open"
      aria-controls="nav"
      @click="open = !open"
    >
      <span class="relative block h-3 w-[18px]" aria-hidden="true">
        <span
          class="absolute left-0 h-0.5 w-[18px] bg-[#07562f] transition-all duration-200"
          :class="open ? 'top-[5px] rotate-45' : 'top-0'"
        />
        <span
          class="absolute top-[5px] left-0 h-0.5 w-[18px] bg-[#07562f] transition-opacity duration-200"
          :class="open ? 'opacity-0' : 'opacity-100'"
        />
        <span
          class="absolute left-0 h-0.5 w-[18px] bg-[#07562f] transition-all duration-200"
          :class="open ? 'top-[5px] -rotate-45' : 'top-2.5'"
        />
      </span>
      <span class="sr-only">{{ open ? 'Close menu' : 'Open menu' }}</span>
    </button>
    <nav
      id="nav"
      class="max-[1100px]:absolute max-[1100px]:inset-x-0 max-[1100px]:top-full max-[1100px]:z-50 max-[1100px]:flex max-[1100px]:flex-col max-[1100px]:items-stretch max-[1100px]:gap-0 max-[1100px]:bg-white max-[1100px]:shadow-[0_18px_30px_#004c3324] max-[1100px]:transition-[max-height,opacity] max-[1100px]:duration-300"
      :class="open
        ? 'max-[1100px]:max-h-[80vh] max-[1100px]:overflow-auto max-[1100px]:py-2 max-[1100px]:pb-4 max-[1100px]:opacity-100 max-[1100px]:pointer-events-auto'
        : 'max-[1100px]:max-h-0 max-[1100px]:overflow-hidden max-[1100px]:opacity-0 max-[1100px]:pointer-events-none'"
      @click="close"
    >
      <NuxtLink
        v-for="item in navLinks"
        :key="item.label + item.to"
        :to="item.to"
        :class="isActive(item.to) ? activeLinkClass : linkClass"
        :style="isActive(item.to) ? { color: 'var(--leads-primary)' } : undefined"
        :aria-current="isActive(item.to) ? 'page' : undefined"
      >
        {{ item.label }}
      </NuxtLink>
      <NuxtLink :to="ctaTo" :class="buyClass">
        <span class="inline-flex items-center gap-2">
          <svg
            class="size-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
          >
            <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
            <circle cx="12" cy="10" r="2.25" />
          </svg>
          <span>{{ ctaLabel }}</span>
        </span>
      </NuxtLink>
    </nav>
  </header>
</template>
