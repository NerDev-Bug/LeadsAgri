<script setup lang="ts">
import { searchContent, searchPlaceholder, studio } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

const page = studio.pages.home
const query = ref('')
const open = ref(false)

const suggestions = computed(() => searchContent(query.value)
  .filter(item => !siteFocus.enabled || item.type === 'Products').slice(0, 6))
const popular = computed(() => (page.fields.popular || '').split(',').map(item => item.trim()).filter(Boolean))
const lift = 'transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0'

function submit(value = query.value) {
  const term = value.trim()
  if (!term) return
  open.value = false
  navigateTo({ path: siteFocus.enabled ? '/products' : '/search', query: { q: term } })
}
</script>

<template>
  <div class="search mx-auto w-[min(75%,1200px)] min-w-0 transition duration-300 max-[1100px]:w-[min(90%,900px)] max-[860px]:mt-3.5 max-[860px]:w-[94%] max-[860px]:rounded-2xl max-[860px]:p-3.5 max-[560px]:mt-2 max-[560px]:w-[calc(100%-24px)] max-[560px]:p-3">
    <form class="transition-shadow duration-200 focus-within:shadow-[0_10px_28px_#08733e2e]" @submit.prevent="submit()">
      <svg class="size-[22px] shrink-0 text-[#4a4a4a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path stroke-linecap="round" d="M15.5 15.5 20 20" />
      </svg>
      <input
        v-model="query"
        name="q"
        :aria-label="siteFocus.enabled ? 'Search products' : 'Search the site'"
        autocomplete="off"
        :placeholder="searchPlaceholder"
        @focus="open = true"
        @input="open = true"
        @keydown.enter.prevent="submit()"
      >
    </form>
    <div class="popular flex flex-wrap items-center gap-x-2 gap-y-2 max-[640px]:mx-1 max-[640px]:mt-3 max-[640px]:text-[12px]">
      <NuxtLink v-if="siteFocus.enabled" class="font-semibold text-[#07562f]" to="/products">{{ page.fields.searchHelper }} →</NuxtLink>
      <span v-else class="max-[640px]:basis-full">{{ page.fields.searchHelper }}</span>
      <span class="text-[#a8b2aa] max-[640px]:hidden" aria-hidden="true">|</span>
      <span class="font-medium">{{ page.fields.popularLabel }}</span>
      <button v-for="item in popular" :key="item" class="chip rounded-full hover:bg-[#07552e] hover:text-white" :class="lift" type="button" @click="submit(item)">
        {{ item }}
      </button>
    </div>
    <div v-if="open && query.trim()" class="suggest animate-[rise_0.22s_ease]">
      <NuxtLink v-for="item in suggestions" :key="item.to + item.name" :to="item.to" @click="open = false">
        {{ item.name }} · {{ item.type }}
      </NuxtLink>
      <p v-if="!suggestions.length">{{ page.fields.noSuggestions }}</p>
    </div>
    <StudioShapes page-key="home" block-id="home-search" />
  </div>
</template>
