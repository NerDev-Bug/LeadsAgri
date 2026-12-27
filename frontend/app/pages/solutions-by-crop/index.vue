<script setup lang="ts">
import { searchContent } from '~/data/content'
import {
  solutionsCrops,
  solutionsCta,
  solutionsHeroSlides,
  solutionsIntro,
  solutionsSearch,
} from '~/data/solutions-page'

useHead({ title: 'Solutions by Crop | LEADS Agri' })

const active = ref(0)
const query = ref('')
const open = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const slide = computed(() => solutionsHeroSlides[active.value] || solutionsHeroSlides[0])
const suggestions = computed(() => searchContent(query.value).slice(0, 6))
const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'

function go(index: number) {
  const total = solutionsHeroSlides.length || 1
  active.value = (index + total) % total
}

function start() {
  stop()
  if (solutionsHeroSlides.length < 2) return
  timer = setInterval(() => go(active.value + 1), 6500)
}

function stop() {
  if (timer) clearInterval(timer)
}

function submit(value = query.value) {
  const term = value.trim()
  if (!term) return
  open.value = false
  navigateTo({ path: '/search', query: { q: term } })
}

onMounted(start)
onUnmounted(stop)
</script>

<template>
  <div class="bg-white text-[#1c2b24]">
    <section
      class="relative m-0 aspect-[3.15/1] min-h-[280px] w-full max-w-none overflow-hidden bg-[#e7f3ea] p-0 max-[900px]:aspect-[16/10] max-[640px]:aspect-[4/5] max-[640px]:min-h-[420px]"
      aria-roledescription="carousel"
      aria-label="Solutions by Crop"
      @mouseenter="stop"
      @mouseleave="start"
    >
      <div
        v-for="(item, index) in solutionsHeroSlides"
        :key="item.title"
        class="absolute inset-0 transition-opacity duration-700 max-[640px]:after:pointer-events-none max-[640px]:after:absolute max-[640px]:after:inset-x-0 max-[640px]:after:bottom-0 max-[640px]:after:z-[1] max-[640px]:after:h-[62%] max-[640px]:after:bg-[linear-gradient(transparent,rgb(255_255_255_/_88%))] max-[640px]:after:content-['']"
        :class="index === active ? 'z-[1] opacity-100' : 'opacity-0'"
        :aria-hidden="index !== active"
      >
        <img
          v-if="item.image"
          class="h-full w-full object-cover object-center max-[640px]:object-[72%_center]"
          :src="item.image"
          :alt="item.title"
        >
        <div
          v-else
          class="flex h-full w-full items-center bg-[#e7f0e4] px-[8%] font-semibold text-[#3d6a4c]"
          :class="item.align === 'right' ? 'justify-start' : 'justify-center'"
        >
          No video/Photo for now
        </div>
        <div
          v-if="item.image && !item.image.endsWith('banner-1.webp')"
          class="pointer-events-none absolute inset-0 z-[1] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_22%)_0%,rgb(255_255_255_/_48%)_40%,rgb(255_255_255_/_92%)_100%)]"
          :class="item.align === 'right'
            ? 'bg-[radial-gradient(ellipse_90%_130%_at_100%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)]'
            : 'bg-[radial-gradient(ellipse_90%_130%_at_0%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)]'"
          aria-hidden="true"
        />
        <div
          class="absolute top-[44%] z-[2] w-[min(42%,520px)] -translate-y-1/2 max-[900px]:top-auto max-[900px]:bottom-16 max-[900px]:w-[min(74%,460px)] max-[900px]:translate-y-0 max-[640px]:w-[calc(100%-96px)]"
          :class="item.align === 'right'
            ? 'right-[8%] left-auto text-left max-[900px]:right-[8%] max-[640px]:right-[48px]'
            : 'left-[8%] max-[900px]:left-[8%] max-[640px]:left-[48px]'"
        >
          <h1 class="m-0 mb-2 text-[clamp(32px,3.8vw,56px)] leading-[0.98] font-extrabold tracking-[-0.03em] whitespace-pre-line text-[#111] max-[640px]:text-[30px]">
            {{ item.title }}
          </h1>
          <p class="m-0 max-w-[34ch] text-[clamp(16px,1.45vw,22px)] leading-[1.25] font-semibold whitespace-pre-line text-[#1d2a24]">
            {{ item.subtitle }}
          </p>
        </div>
      </div>

      <button
        class="absolute top-[46%] left-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Previous Solutions by Crop banner"
        @click="go(active - 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="absolute top-[46%] right-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Next Solutions by Crop banner"
        @click="go(active + 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="absolute bottom-[74px] left-1/2 z-[3] flex -translate-x-1/2 gap-2 max-[640px]:bottom-[88px]" role="tablist" aria-label="Solutions by Crop banners">
        <button
          v-for="(item, index) in solutionsHeroSlides"
          :key="item.title + index"
          class="size-2.5 rounded-full border-[1.5px] border-white p-0"
          :class="index === active ? 'bg-white' : 'bg-white/55'"
          type="button"
          :aria-label="`Show ${item.title}`"
          :aria-selected="index === active"
          @click="go(index)"
        />
      </div>
      <svg class="pointer-events-none absolute inset-x-0 -bottom-px z-[2] h-[62px] w-full" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 48C210 92 390 10 620 40C860 72 1080 78 1440 34V90H0Z" fill="#ffffff" />
        <path d="M0 30C230 78 450 16 700 44C960 74 1180 78 1440 32V58C1180 96 960 90 700 62C450 34 230 92 0 52Z" fill="#4caf45" />
      </svg>
      <span class="sr-only">{{ slide?.title }}</span>
    </section>

    <section :class="[wrap, 'relative z-[4] m-0 -mt-11 max-w-none p-0 max-[640px]:-mt-6']">
      <form class="m-0 rounded-[28px] border border-[#e6eee8] bg-white px-3.5 pt-3 pb-2.5 shadow-[0_14px_34px_rgb(16_60_32_/_14%)] max-[640px]:rounded-[22px] max-[640px]:px-3" @submit.prevent="submit()">
        <div class="flex items-center gap-2.5 rounded-full border border-[#e4ebe6] bg-white py-1 pr-1 pl-4">
          <svg class="size-[18px] shrink-0 text-[#5c6560]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path stroke-linecap="round" d="M15.5 15.5 20 20" />
          </svg>
          <input
            v-model="query"
            class="m-0 min-h-[36px] w-full border-0 bg-transparent p-0 text-[15px] text-[#1c2b24] outline-none placeholder:text-[#8a938d]"
            name="q"
            autocomplete="off"
            :placeholder="solutionsSearch.placeholder"
            @focus="open = true"
            @input="open = true"
          >
          <button class="m-0 flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#128046] p-0 text-white hover:bg-[#0d6a39]" type="submit" aria-label="Search">
            <svg class="block size-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path stroke-linecap="round" d="M15.5 15.5 20 20" />
            </svg>
          </button>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-2 px-2 text-[13px] text-[#4f5b55]">
          <span>{{ solutionsSearch.helper }}</span>
          <span class="mx-1 h-4 w-px bg-[#d5ddd8] max-[640px]:hidden" aria-hidden="true" />
          <span>{{ solutionsSearch.popularLabel }}</span>
          <button
            v-for="item in solutionsSearch.popular"
            :key="item"
            class="rounded-full bg-[#e7f0e8] px-3 py-[5px] text-[12px] font-medium text-[#2f6a42] hover:bg-[#d5e6d8] hover:text-[#1b5434]"
            type="button"
            @click="submit(item)"
          >
            {{ item }}
          </button>
        </div>
        <div v-if="open && query.trim()" class="m-0 mt-2 grid grid-cols-1 gap-1 px-1">
          <NuxtLink
            v-for="item in suggestions"
            :key="item.to + item.name"
            class="rounded-lg px-2 py-1.5 text-[14px] text-[#1c2b24] no-underline hover:bg-[#eef6ee]"
            :to="item.to"
            @click="open = false"
          >
            {{ item.name }} · {{ item.type }}
          </NuxtLink>
          <p v-if="!suggestions.length" class="m-0 px-2 py-1.5 text-[14px] text-[#3d4a43]">No matching results. Try another keyword.</p>
        </div>
      </form>
    </section>

    <section :class="[wrap, 'm-0 grid max-w-none grid-cols-[minmax(0,1.05fr)_auto_minmax(0,1.28fr)] items-center gap-x-7 gap-y-4 p-0 pt-9 pb-6 max-[900px]:grid-cols-1']">
      <h2 :class="[heading, 'text-[clamp(30px,3vw,40px)] leading-[1.02] whitespace-pre-line']">
        {{ solutionsIntro.title }}
      </h2>
      <span class="h-[78px] w-[3px] self-center rounded-full bg-[#2f9a45] max-[900px]:hidden" aria-hidden="true" />
      <p class="m-0 self-center text-[15px] leading-[1.5] text-[#2c3330]">{{ solutionsIntro.text }}</p>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-7']">
      <div class="m-0 grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <NuxtLink
          v-for="crop in solutionsCrops"
          :key="crop.to"
          class="flex min-w-0 flex-col overflow-hidden rounded-[16px] bg-white no-underline shadow-[0_8px_22px_rgb(16_60_32_/_10%)]"
          :to="crop.to"
        >
          <div class="aspect-[16/10] w-full overflow-hidden bg-[#e7f0e4]">
            <StoryMedia
              :image="crop.image"
              :video="crop.video"
              :alt="crop.alt"
            />
          </div>
          <div class="flex min-h-[118px] items-start gap-3 px-3.5 py-3.5">
            <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#e7f4e6] text-[#2f9a45]" aria-hidden="true">
              <svg v-if="crop.icon === 'rice'" class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M32 54V28" stroke-linecap="round" />
                <path d="M32 30c-8-2-13-8-14-16 8 1 13 7 14 16Z" stroke-linejoin="round" />
                <path d="M32 34c8-2 13-8 14-16-8 1-13 7-14 16Z" stroke-linejoin="round" />
                <path d="M32 42c-7-1-11-6-12-12 7 1 11 6 12 12Z" stroke-linejoin="round" />
                <path d="M32 46c7-1 11-6 12-12-7 1-11 6-12 12Z" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="crop.icon === 'corn'" class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M32 54V22" stroke-linecap="round" />
                <path d="M32 28c-9-1-15-8-16-17 9 1 15 8 16 17Z" stroke-linejoin="round" />
                <path d="M32 34c9-1 15-8 16-17-9 1-15 8-16 17Z" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="crop.icon === 'upland'" class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M32 52V30" stroke-linecap="round" />
                <path d="M32 34c-8.5-1-14.5-7.6-15.5-16.5 9.6 1 15.2 7.6 15.5 16.5Z" stroke-linejoin="round" />
                <path d="M32 38c8.5-1 14.5-7.6 15.5-16.5-9.6 1-15.2 7.6-15.5 16.5Z" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="crop.icon === 'lowland'" class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M20 46c8-18 16-26 28-30-2 14-10 24-28 30Z" stroke-linejoin="round" />
                <path d="M28 40c4-6 9-10 16-13" stroke-linecap="round" />
              </svg>
              <svg v-else-if="crop.icon === 'mango'" class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M22 44c10-2 22-12 24-26-14 2-24 12-24 26Z" stroke-linejoin="round" />
                <path d="M28 40c4-6 10-11 16-14" stroke-linecap="round" />
              </svg>
              <svg v-else class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <path d="M24 50V18" stroke-linecap="round" />
                <path d="M32 50V14" stroke-linecap="round" />
                <path d="M40 50V20" stroke-linecap="round" />
                <path d="M20 28h8M28 24h8M36 30h8" stroke-linecap="round" />
              </svg>
            </span>
            <span class="min-w-0 flex-1">
              <span class="mb-1 block text-[18px] leading-[1.1] font-extrabold whitespace-pre-line text-[#145c36]">{{ crop.title }}</span>
              <span class="block text-[13px] leading-[1.35] text-[#4a554f]">{{ crop.text }}</span>
            </span>
            <span class="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#c5d9cb] bg-white text-[#1f8a45]" aria-hidden="true">
              <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
      <div class="m-0 flex w-full items-center justify-between gap-6 rounded-[16px] bg-[#eef6ee] px-7 py-5 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:justify-start max-[900px]:gap-4 max-[900px]:px-5 max-[900px]:py-5">
        <div class="flex min-w-0 items-center gap-5 max-[640px]:flex-col max-[640px]:text-center">
          <span class="flex size-[72px] shrink-0 items-center justify-center text-[#1f8a45] max-[640px]:size-[62px]" aria-hidden="true">
            <svg class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M16 14h32c5.5 0 10 4.4 10 10v11c0 5.6-4.5 10-10 10H34l-8 8v-8h-10c-5.5 0-10-4.4-10-10V24c0-5.6 4.5-10 10-10Z" stroke-linejoin="round" />
              <path d="M32 39V27" stroke-linecap="round" />
              <path d="M32 29c-5.4-.7-8.8-4.6-9.4-9.8 5.8.7 9.1 4.6 9.4 9.8Z" stroke-linejoin="round" />
              <path d="M32 32.4c5.4-.7 8.8-4.6 9.4-9.8-5.8.7-9.1 4.6-9.4 9.8Z" stroke-linejoin="round" />
            </svg>
          </span>
          <div class="min-w-0">
            <h2 :class="[heading, 'mb-2 text-[22px] leading-[1.1] max-[640px]:text-[20px]']">
              {{ solutionsCta.title }}
            </h2>
            <ul class="m-0 flex list-none flex-col gap-1 p-0">
              <li
                v-for="point in solutionsCta.points"
                :key="point"
                class="m-0 flex items-start gap-2 text-[14px] leading-[1.35] text-[#2c3330] max-[640px]:justify-center"
              >
                <svg class="mt-0.5 size-4 shrink-0 text-[#2f9a45]" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M2.5 8.2 6.2 12 13.5 4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>
        </div>
        <span class="h-[78px] w-[3px] shrink-0 rounded-full bg-[#8fbf98] max-[900px]:hidden" aria-hidden="true" />
        <NuxtLink
          class="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#128046] px-5 py-2.5 text-[15px] font-extrabold text-white no-underline hover:bg-[#0d6a39] hover:text-white max-[900px]:w-full"
          :to="solutionsCta.to"
        >
          <svg class="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8s5.3 1.6 6.5 4.8" stroke-linecap="round" />
          </svg>
          {{ solutionsCta.cta }}
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
