<script setup lang="ts">
import { searchContent } from '~/data/content'
import {
  bossCategories,
  bossCta,
  bossFeatured,
  bossHeroSlides,
  bossIntro,
  bossJourney,
  bossSearch,
} from '~/data/boss-page'

useHead({ title: 'Boss ng Bukid | LEADS Agri' })

const active = ref(0)
const storyActive = ref(0)
const query = ref('')
const open = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const slide = computed(() => bossHeroSlides[active.value] || bossHeroSlides[0])
const suggestions = computed(() => searchContent(query.value).slice(0, 6))
const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'
const body = 'm-0 text-[15px] leading-[1.45] text-[#2a3b32]'
const action = 'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#128046] px-[18px] py-2.5 text-[15px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white'

const visibleStories = computed(() => {
  const items = bossFeatured.items
  if (!items.length) return []
  return [0, 1, 2].map(offset => items[(storyActive.value + offset) % items.length])
})

function go(index: number) {
  const total = bossHeroSlides.length || 1
  active.value = (index + total) % total
}

function goStory(index: number) {
  const total = bossFeatured.items.length || 1
  storyActive.value = (index + total) % total
}

function start() {
  stop()
  if (bossHeroSlides.length < 2) return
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

function openPopular(to: string) {
  if (to.startsWith('#')) {
    document.querySelector(to)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  navigateTo(to)
}

function openCategory(event: Event, to: string) {
  if (!to.startsWith('#')) return
  event.preventDefault()
  openPopular(to)
}

function watchStory() {
  document.getElementById('farmer-journey')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

onMounted(start)
onUnmounted(stop)
</script>

<template>
  <div class="bg-white text-[#1c2b24]">
    <section
      class="relative m-0 aspect-[3.15/1] min-h-[280px] w-full max-w-none overflow-hidden bg-[#e7f3ea] p-0 max-[900px]:aspect-[16/10] max-[640px]:aspect-[4/5] max-[640px]:min-h-[420px]"
      aria-roledescription="carousel"
      aria-label="Boss ng Bukid"
      @mouseenter="stop"
      @mouseleave="start"
    >
      <div
        v-for="(item, index) in bossHeroSlides"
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
          v-if="item.image && !item.image.endsWith('banner-1.webp')"
          class="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_90%_130%_at_0%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_22%)_0%,rgb(255_255_255_/_48%)_40%,rgb(255_255_255_/_92%)_100%)]"
          aria-hidden="true"
        />
        <div class="absolute top-[44%] left-[8%] z-[2] w-[min(42%,520px)] -translate-y-1/2 max-[900px]:top-auto max-[900px]:bottom-16 max-[900px]:left-[8%] max-[900px]:w-[min(74%,460px)] max-[900px]:translate-y-0 max-[640px]:left-[48px] max-[640px]:w-[calc(100%-96px)]">
          <h1 class="m-0 mb-2 text-[clamp(32px,3.8vw,56px)] leading-[0.98] font-extrabold tracking-[-0.03em] whitespace-pre-line text-[#0d4f32] max-[640px]:text-[30px]">
            {{ item.title }}
          </h1>
          <p class="m-0 max-w-[28ch] text-[clamp(16px,1.45vw,22px)] leading-[1.25] font-semibold whitespace-pre-line text-[#1d2a24]">
            {{ item.subtitle }}
          </p>
        </div>
      </div>

      <button
        class="absolute top-[46%] left-[1.4%] z-[3] m-0 flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Previous Boss ng Bukid banner"
        @click="go(active - 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="absolute top-[46%] right-[1.4%] z-[3] m-0 flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Next Boss ng Bukid banner"
        @click="go(active + 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="absolute bottom-[74px] left-1/2 z-[3] flex -translate-x-1/2 gap-2 max-[640px]:bottom-[88px]" role="tablist" aria-label="Boss ng Bukid banners">
        <button
          v-for="(item, index) in bossHeroSlides"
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
            :placeholder="bossSearch.placeholder"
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
          <span>{{ bossSearch.helper }}</span>
          <span class="mx-1 h-4 w-px bg-[#d5ddd8] max-[640px]:hidden" aria-hidden="true" />
          <span>{{ bossSearch.popularLabel }}</span>
          <button
            v-for="item in bossSearch.popular"
            :key="item.label"
            class="rounded-full bg-[#e7f0e8] px-3 py-[5px] text-[12px] font-medium text-[#2f6a42] hover:bg-[#d5e6d8] hover:text-[#1b5434]"
            type="button"
            @click="openPopular(item.to)"
          >
            {{ item.label }}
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
        {{ bossIntro.title }}
      </h2>
      <span class="h-[78px] w-[3px] self-center rounded-full bg-[#2f9a45] max-[900px]:hidden" aria-hidden="true" />
      <p class="m-0 self-center text-[15px] leading-[1.5] text-[#2c3330]">{{ bossIntro.text }}</p>
    </section>

    <section id="farmer-journey" :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
      <div class="m-0 grid w-full grid-cols-[minmax(0,1.7fr)_minmax(340px,0.95fr)] items-stretch gap-0 overflow-hidden rounded-[18px] bg-[#f3f8f1] max-[900px]:grid-cols-1">
        <div class="relative h-full min-h-[292px] w-full min-w-0 max-w-full overflow-hidden rounded-l-[18px] bg-[#e7f0e4] max-[1100px]:min-h-[268px] max-[900px]:aspect-[2.15/1] max-[900px]:min-h-0 max-[900px]:rounded-t-[18px] max-[900px]:rounded-b-none max-[640px]:aspect-[16/10]">
          <StoryMedia
            :image="bossJourney.image"
            :video="bossJourney.video"
            :alt="bossJourney.alt"
            :playable="true"
            play-variant="light"
            play-class="top-1/2 left-[54%]"
            image-class="object-[92%_36%]"
          />
        </div>
        <div class="flex min-w-0 flex-col justify-center px-6 py-5 max-[900px]:px-4 max-[900px]:py-4">
          <h2 :class="[heading, 'mb-3 text-[clamp(26px,2.3vw,31px)] leading-[1.05] whitespace-pre-line max-[360px]:text-[22px]']">
            {{ bossJourney.title }}
          </h2>
          <p class="m-0 mb-5 max-w-[312px] text-[15px] leading-[1.38] whitespace-pre-line text-[#3d4a43] max-[640px]:max-w-none max-[640px]:whitespace-normal">{{ bossJourney.text }}</p>
          <button class="inline-flex min-h-[42px] w-fit items-center justify-center gap-2 rounded-[8px] bg-[#128046] px-[18px] py-2.5 text-[15px] font-bold text-white hover:bg-[#0d6a39]" type="button" @click="watchStory">
            {{ bossJourney.cta }}
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-8']">
      <div class="m-0 grid grid-cols-3 items-stretch gap-4 max-[900px]:grid-cols-1 max-[900px]:gap-3">
        <NuxtLink
          v-for="item in bossCategories"
          :key="item.title"
          class="flex h-full min-h-[122px] items-center gap-3.5 rounded-[16px] border border-[#e3eee5] bg-[#f4f8f4] px-4 py-[18px] no-underline hover:bg-[#eef6ee] max-[1100px]:gap-2.5 max-[1100px]:px-3 max-[640px]:gap-3.5 max-[640px]:px-3.5"
          :to="item.to"
          @click="openCategory($event, item.to)"
        >
          <span class="flex size-[62px] shrink-0 items-center justify-center rounded-full bg-[#d7efd3] text-[#1f8a45] max-[1100px]:size-[52px] max-[640px]:size-[58px]" aria-hidden="true">
            <svg v-if="item.icon === 'stories'" class="size-9" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <circle cx="32" cy="18" r="7" />
              <circle cx="15.5" cy="22" r="5.4" />
              <circle cx="48.5" cy="22" r="5.4" />
              <path d="M19.5 47c1.5-8.2 6.4-12.4 12.5-12.4S43 38.8 44.5 47" stroke-linecap="round" />
              <path d="M6.5 45c1.1-5.6 4-8.6 8.6-8.6" stroke-linecap="round" />
              <path d="M57.5 45c-1.1-5.6-4-8.6-8.6-8.6" stroke-linecap="round" />
            </svg>
            <svg v-else-if="item.icon === 'tips'" class="size-9" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M32 11c-8.2 0-14.6 6.2-14.6 14.2 0 5.5 2.7 9.2 6.4 12V42h16.4v-4.8c3.7-2.8 6.4-6.5 6.4-12C46.6 17.2 40.2 11 32 11Z" stroke-linejoin="round" />
              <path d="M26 47.5h12M28.2 52.5h7.6" stroke-linecap="round" />
              <path d="M32 5.5v3.2M19.2 12.2l2.4 2.4M44.8 12.2l-2.4 2.4M13.5 25.5h3.4M47.1 25.5h3.4" stroke-linecap="round" />
            </svg>
            <svg v-else class="size-9" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M22 13h20v8.5c0 8-4.4 13.2-10 15.2-5.6-2-10-7.2-10-15.2V13Z" stroke-linejoin="round" />
              <path d="M22 17h-6.5c0 7 3.2 11.2 8 13.2M42 17h6.5c0 7-3.2 11.2-8 13.2" stroke-linecap="round" />
              <path d="M32 36.7v7.2" stroke-linecap="round" />
              <path d="M25.5 44h13v5.2h-13z" stroke-linejoin="round" />
              <path d="M23 52.5h18" stroke-linecap="round" />
            </svg>
          </span>
          <span class="min-w-0 flex-1">
            <span class="mb-1 block text-[17px] leading-[1.15] font-extrabold whitespace-nowrap text-[#145c36] max-[1100px]:text-[15px] max-[640px]:text-[16px]">{{ item.title }}</span>
            <span class="block text-[13.5px] leading-[1.35] whitespace-pre-line text-[#4a554f] max-[640px]:whitespace-normal">{{ item.text }}</span>
          </span>
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#c5d9cb] bg-white text-[#1f8a45] max-[1100px]:size-8 max-[640px]:size-9" aria-hidden="true">
            <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </NuxtLink>
      </div>
    </section>

    <section id="featured-stories" :class="[wrap, 'm-0 max-w-none p-0 pb-8']">
      <div class="mb-4 flex items-end justify-between gap-3">
        <h2 :class="[heading, 'text-[clamp(26px,2.4vw,34px)] leading-[1.1]']">
          {{ bossFeatured.title }}
        </h2>
        <NuxtLink class="inline-flex items-center gap-1 text-[14px] font-bold text-[#1f8a45] no-underline" :to="bossFeatured.viewAllTo">
          {{ bossFeatured.viewAll }}
          <span aria-hidden="true">›</span>
        </NuxtLink>
      </div>
      <div class="relative px-7 max-[900px]:px-0">
        <button
          class="absolute top-[38%] left-0 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)] max-[900px]:left-1"
          type="button"
          aria-label="Previous featured story"
          @click="goStory(storyActive - 1)"
        >
          <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div class="m-0 grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
          <article
            v-for="(item, index) in visibleStories"
            :key="item.title + index"
            class="overflow-hidden rounded-[16px] bg-white shadow-[0_8px_22px_rgb(16_60_32_/_8%)]"
            :class="index === 0 ? '' : 'max-[900px]:hidden'"
          >
            <div class="aspect-[16/10] w-full min-w-0 max-w-full">
              <StoryMedia :image="item.image" :video="item.video" :alt="item.alt" />
            </div>
            <div class="flex items-start gap-3 px-3.5 py-3.5">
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
        <button
          class="absolute top-[38%] right-0 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)] max-[900px]:right-1"
          type="button"
          aria-label="Next featured story"
          @click="goStory(storyActive + 1)"
        >
          <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <div class="mt-4 flex justify-center gap-2" role="tablist" aria-label="Featured stories">
        <button
          v-for="(item, index) in bossFeatured.items"
          :key="item.title"
          class="size-2.5 rounded-full p-0"
          :class="index === storyActive ? 'bg-[#2f9a45]' : 'bg-[#c9d8cc]'"
          type="button"
          :aria-label="`Show ${item.title}`"
          :aria-selected="index === storyActive"
          @click="goStory(index)"
        />
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
      <div class="m-0 flex w-full items-center gap-5 rounded-[16px] bg-[#eef6ee] px-7 py-4 max-[1100px]:gap-4 max-[1100px]:px-5 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-4 max-[900px]:px-5 max-[900px]:py-5">
        <div class="flex shrink-0 items-center gap-3.5 max-[900px]:justify-center">
          <span class="flex size-[72px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-[#2f9a45] text-[#1f8a45] max-[640px]:size-[62px]" aria-hidden="true">
            <svg class="size-[46px] max-[640px]:size-10" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6">
              <circle cx="32" cy="20" r="7" />
              <circle cx="16" cy="24" r="5" />
              <circle cx="48" cy="24" r="5" />
              <path d="M20 48c1.2-8 6-12.5 12-12.5S42.8 40 44 48" stroke-linecap="round" />
              <path d="M8 46c.8-5 3.4-8 7.6-8" stroke-linecap="round" />
              <path d="M56 46c-.8-5-3.4-8-7.6-8" stroke-linecap="round" />
            </svg>
          </span>
          <h2 :class="[heading, 'text-[22px] leading-[1.08] whitespace-pre-line max-[640px]:text-[20px]']">
            {{ bossCta.title }}
          </h2>
        </div>
        <span class="h-[62px] w-[2px] shrink-0 rounded-full bg-[#8fbf98] max-[900px]:hidden" aria-hidden="true" />
        <ul class="m-0 flex min-w-0 flex-1 list-none flex-col gap-1.5 p-0 max-[900px]:items-center">
          <li
            v-for="point in bossCta.points"
            :key="point"
            class="m-0 flex items-start gap-2 text-[14px] leading-[1.3] text-[#2c3330] max-[900px]:justify-center max-[900px]:text-center"
          >
            <svg class="mt-0.5 size-[15px] shrink-0 text-[#2f9a45]" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M2.5 8.2 6.2 12 13.5 4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span class="whitespace-pre-line max-[900px]:w-fit max-[900px]:whitespace-normal">{{ point }}</span>
          </li>
        </ul>
        <a
          v-if="bossCta.external"
          class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#128046] px-5 py-2.5 text-[15px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white max-[900px]:w-full"
          :href="bossCta.to"
          target="_blank"
          rel="noopener"
        >
          <svg class="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8s5.3 1.6 6.5 4.8" stroke-linecap="round" />
          </svg>
          {{ bossCta.cta }}
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
        <NuxtLink
          v-else
          class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#128046] px-5 py-2.5 text-[15px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white max-[900px]:w-full"
          :to="bossCta.to"
        >
          {{ bossCta.cta }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
