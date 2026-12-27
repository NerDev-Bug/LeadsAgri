<script setup lang="ts">
import { searchContent } from '~/data/content'
import {
  yearsCta,
  yearsDecades,
  yearsHeroSlides,
  yearsPartnership,
  yearsPillars,
  yearsSearch,
  yearsStory,
} from '~/data/years-page'

useHead({ title: '30 Years of Growing Together | LEADS Agri' })

const active = ref(0)
const query = ref('')
const open = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const slide = computed(() => yearsHeroSlides[active.value] || yearsHeroSlides[0])
const suggestions = computed(() => searchContent(query.value).slice(0, 6))
const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'
const body = 'm-0 text-[15px] leading-[1.45] text-[#2a3b32]'
const action = 'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#128046] px-[18px] py-2.5 text-[15px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white'

function go(index: number) {
  const total = yearsHeroSlides.length || 1
  active.value = (index + total) % total
}

function start() {
  stop()
  if (yearsHeroSlides.length < 2) return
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
      aria-label="30 Years of Growing Together"
      @mouseenter="stop"
      @mouseleave="start"
    >
      <div
        v-for="(item, index) in yearsHeroSlides"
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
          class="grid h-full w-full place-items-center bg-[#e7f0e4] font-semibold text-[#3d6a4c]"
        >
          No video/Photo for now
        </div>
        <div
          class="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_90%_130%_at_0%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_22%)_0%,rgb(255_255_255_/_48%)_40%,rgb(255_255_255_/_92%)_100%)]"
          aria-hidden="true"
        />
        <div class="absolute top-[44%] left-[10%] z-[2] w-[min(46%,560px)] -translate-y-1/2 max-[900px]:top-auto max-[900px]:bottom-16 max-[900px]:left-[8%] max-[900px]:w-[min(74%,460px)] max-[900px]:translate-y-0 max-[640px]:left-[48px] max-[640px]:w-[calc(100%-96px)]">
          <h1 class="m-0 mb-2 text-[clamp(32px,3.8vw,56px)] leading-[0.98] font-extrabold tracking-[-0.03em] whitespace-pre-line text-[#1a1a1a] max-[640px]:text-[28px]">
            {{ item.title }}
          </h1>
          <p class="m-0 max-w-[34ch] text-[clamp(16px,1.45vw,22px)] leading-[1.25] font-semibold text-[#1d2a24]">
            {{ item.subtitle }}
          </p>
        </div>
      </div>

      <button
        class="absolute top-[46%] left-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Previous anniversary banner"
        @click="go(active - 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="absolute top-[46%] right-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Next anniversary banner"
        @click="go(active + 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="absolute bottom-[74px] left-1/2 z-[3] flex -translate-x-1/2 gap-2 max-[640px]:bottom-[88px]" role="tablist" aria-label="Anniversary banners">
        <button
          v-for="(item, index) in yearsHeroSlides"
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
            :placeholder="yearsSearch.placeholder"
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
          <span>{{ yearsSearch.helper }}</span>
          <span class="mx-1 h-4 w-px bg-[#d5ddd8] max-[640px]:hidden" aria-hidden="true" />
          <span>{{ yearsSearch.popularLabel }}</span>
          <button
            v-for="item in yearsSearch.popular"
            :key="item"
            class="rounded-full bg-[#e7f0e8] px-3 py-[5px] text-[12px] font-medium text-[#2f6a42] hover:bg-[#d5e6d8] hover:text-[#1b5434]"
            type="button"
            @click="submit(item)"
          >
            {{ item }}
          </button>
        </div>
        <div v-if="open && query.trim()" class="m-0 mt-2 grid gap-1 px-1">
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
        {{ yearsPartnership.title }}
      </h2>
      <span class="h-[78px] w-[3px] self-center rounded-full bg-[#2f9a45] max-[900px]:hidden" aria-hidden="true" />
      <p class="m-0 self-center text-[15px] leading-[1.5] text-[#2c3330]">{{ yearsPartnership.text }}</p>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-8']">
      <div class="m-0 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <article
          v-for="item in yearsPillars"
          :key="item.title"
          class="flex items-start gap-3 rounded-[14px] bg-[#f3f8f3] px-3.5 py-4"
        >
          <span class="mt-0.5 flex size-[42px] shrink-0 items-center justify-center text-[#2f9a45]" aria-hidden="true">
            <svg v-if="item.icon === 'calendar'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
              <rect x="10" y="14" width="44" height="40" rx="6" />
              <path d="M10 26h44M22 10v10M42 10v10" stroke-linecap="round" />
              <path d="M20 36h6M32 36h6M44 36h6M20 46h6M32 46h6" stroke-linecap="round" />
            </svg>
            <svg v-else-if="item.icon === 'community'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
              <circle cx="32" cy="18" r="7.5" />
              <circle cx="15" cy="22" r="5.5" />
              <circle cx="49" cy="22" r="5.5" />
              <path d="M18.5 50c1.2-8.4 6.2-13 13.5-13s12.3 4.6 13.5 13" stroke-linecap="round" />
              <path d="M6.5 48c.8-5.6 3.6-8.8 8.2-8.8 1.5 0 2.8.4 4 1.1" stroke-linecap="round" />
              <path d="M57.5 48c-.8-5.6-3.6-8.8-8.2-8.8-1.5 0-2.8.4-4 1.1" stroke-linecap="round" />
            </svg>
            <svg v-else-if="item.icon === 'sprout'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
              <path d="M32 54V30" stroke-linecap="round" />
              <path d="M32 34c-9-1-15-8-16-17 10 1 16 8 16 17Z" stroke-linejoin="round" />
              <path d="M32 38c9-1 15-8 16-17-10 1-16 8-16 17Z" stroke-linejoin="round" />
            </svg>
            <svg v-else class="size-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <path d="m11 17 2 2a1 1 0 1 0 3-3" />
              <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
              <path d="m21 3 1 11h-2" />
              <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
              <path d="M3 4h8" />
            </svg>
          </span>
          <div>
            <h3 class="m-0 mb-1 text-[16px] leading-[1.15] font-extrabold whitespace-pre-line text-[#145c36]">{{ item.title }}</h3>
            <p class="m-0 text-[13px] leading-[1.35] text-[#4a554f]">{{ item.text }}</p>
          </div>
        </article>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-8']">
      <h2 :class="[heading, 'mb-2 text-[clamp(26px,2.4vw,34px)] leading-[1.1]']">
        {{ yearsDecades.title }}
      </h2>
      <p :class="[body, 'mb-5 max-w-[78ch]']">{{ yearsDecades.text }}</p>
      <div class="m-0 grid grid-cols-3 gap-4 max-[1100px]:grid-cols-1">
        <article
          v-for="item in yearsDecades.items"
          :key="item.title"
          class="overflow-hidden rounded-[16px] bg-white shadow-[0_8px_22px_rgb(16_60_32_/_8%)]"
        >
          <div class="aspect-[16/9] min-h-[150px]">
            <StoryMedia :image="item.image" :video="item.video" :alt="item.alt" />
          </div>
          <div class="flex items-start gap-3 px-3.5 py-3.5">
            <span class="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[#e7f4e6] text-[#2f9a45]" aria-hidden="true">
              <svg v-if="item.icon === 'crop'" class="size-6" viewBox="0 0 64 64" fill="currentColor">
                <path d="M29.2 56V34.2C27.4 25.6 21.2 19.6 12 17.4c1.6 10.2 7.4 16.6 17.2 18.6Z" />
                <path d="M34.8 56V31.4c1.8-9.6 8.8-16.2 19.2-17.8-1.8 11.2-8.6 18.2-19.2 20.2Z" />
                <rect x="29.4" y="32" width="5.2" height="24" rx="2.2" />
              </svg>
              <svg v-else-if="item.icon === 'community'" class="size-6" viewBox="0 0 64 64" fill="currentColor">
                <circle cx="32" cy="18" r="8" />
                <circle cx="15.5" cy="22" r="6" />
                <circle cx="48.5" cy="22" r="6" />
                <path d="M18 50c1.4-9.2 6.6-14 14-14s12.6 4.8 14 14H18Z" />
              </svg>
              <svg v-else class="size-6" viewBox="0 0 64 64" fill="currentColor">
                <rect x="12" y="34" width="8" height="16" rx="1.4" />
                <rect x="26" y="26" width="8" height="24" rx="1.4" />
                <rect x="40" y="18" width="8" height="32" rx="1.4" />
                <path d="M16 24.5 38.5 12l3.2 4.2 3.4-8.2 8.2 3.2-3.2 8.4-4.4-1.8-20.2 12.2-3.5-4.5Z" />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <h3 class="m-0 mb-1 text-[16px] font-extrabold text-[#145c36]">{{ item.title }}</h3>
              <p :class="body">{{ item.text }}</p>
            </div>
            <NuxtLink
              class="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#b7d4be] text-[#1f8a45] no-underline"
              :to="item.to"
              :aria-label="item.title"
            >
              <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-5']">
      <div class="relative m-0 grid w-full grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-stretch gap-0 overflow-hidden rounded-[18px] bg-[#f4faf3] max-[980px]:grid-cols-1">
        <div class="relative h-full min-h-[240px] w-full min-w-0 overflow-hidden max-[980px]:aspect-video max-[980px]:h-auto max-[980px]:min-h-[180px]">
          <StoryMedia
            :image="yearsStory.image"
            :video="yearsStory.video"
            :alt="yearsStory.alt"
            image-class="object-center"
          />
        </div>
        <div class="relative z-[1] flex min-w-0 flex-col justify-center px-5 pt-5 pb-12 max-[980px]:pt-4 max-[980px]:pb-14">
          <h2 :class="[heading, 'mb-2 text-[clamp(24px,2.3vw,32px)] leading-[1.1]']">
            {{ yearsStory.title }}
          </h2>
          <p :class="[body, 'mb-4']">{{ yearsStory.text }}</p>
          <NuxtLink :class="[action, 'relative z-[1] self-start']" :to="yearsStory.to">
            {{ yearsStory.cta }}
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </NuxtLink>
          <svg class="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[72px] w-full max-[980px]:h-[58px]" viewBox="0 0 520 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 78C70 78 120 42 210 46C310 50 390 22 520 8V90H0Z" fill="#b7e38a" />
            <path d="M0 86C90 86 160 58 260 60C360 62 430 38 520 24V90H0Z" fill="#2f9a45" />
          </svg>
        </div>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
      <div class="m-0 flex w-full flex-wrap items-center justify-center gap-x-7 gap-y-4 rounded-[16px] bg-[#eef6ee] px-6 py-5 max-[900px]:flex-col max-[900px]:px-5 max-[640px]:px-4">
        <div class="flex items-center gap-4 max-[640px]:flex-col max-[640px]:text-center">
          <span class="flex size-[68px] shrink-0 items-center justify-center text-[#1f8a45]" aria-hidden="true">
            <svg class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M16 14h32c5.5 0 10 4.4 10 10v11c0 5.6-4.5 10-10 10H34l-8 8v-8h-10c-5.5 0-10-4.4-10-10V24c0-5.6 4.5-10 10-10Z" stroke-linejoin="round" />
              <path d="M32 39V27" stroke-linecap="round" />
              <path d="M32 29c-5.4-.7-8.8-4.6-9.4-9.8 5.8.7 9.1 4.6 9.4 9.8Z" stroke-linejoin="round" />
              <path d="M32 32.4c5.4-.7 8.8-4.6 9.4-9.8-5.8.7-9.1 4.6-9.4 9.8Z" stroke-linejoin="round" />
            </svg>
          </span>
          <div>
            <h2 :class="[heading, 'mb-1.5 text-[20px] leading-[1.15]']">
              {{ yearsCta.title }}
            </h2>
            <ul class="m-0 list-none p-0">
              <li
                v-for="point in yearsCta.points"
                :key="point"
                :class="[body, 'flex items-start gap-2 max-[640px]:justify-center']"
              >
                <span class="font-extrabold text-[#1f8a45]" aria-hidden="true">✓</span>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>
        </div>
        <span class="h-[54px] w-[3px] shrink-0 rounded-full bg-[#7fb88a] max-[900px]:hidden" aria-hidden="true" />
        <NuxtLink :class="[action, 'rounded-[10px] px-5']" :to="yearsCta.to">
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8s5.3 1.6 6.5 4.8" stroke-linecap="round" />
          </svg>
          {{ yearsCta.cta }}
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
