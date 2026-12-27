<script setup lang="ts">
import { searchContent } from '~/data/content'
import {
  digisakaCta,
  digisakaFeatures,
  digisakaHeroSlides,
  digisakaInfo,
  digisakaIntro,
  digisakaSearch,
} from '~/data/digisaka-page'

useHead({ title: 'Digisaka | LEADS Agri' })

const active = ref(0)
const query = ref('')
const open = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const slide = computed(() => digisakaHeroSlides[active.value] || digisakaHeroSlides[0])
const suggestions = computed(() => searchContent(query.value).slice(0, 6))
const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'

function go(index: number) {
  const total = digisakaHeroSlides.length || 1
  active.value = (index + total) % total
}

function start() {
  stop()
  if (digisakaHeroSlides.length < 2) return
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
      aria-label="Digisaka"
      @mouseenter="stop"
      @mouseleave="start"
    >
      <div
        v-for="(item, index) in digisakaHeroSlides"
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
          class="flex h-full w-full items-center justify-center bg-[#e7f0e4] font-semibold text-[#3d6a4c]"
        >
          No video/Photo for now
        </div>
        <div
          v-if="item.image && !item.image.endsWith('banner-1.webp')"
          class="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_90%_130%_at_0%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_22%)_0%,rgb(255_255_255_/_48%)_40%,rgb(255_255_255_/_92%)_100%)]"
          aria-hidden="true"
        />
        <div class="absolute top-[44%] left-[8%] z-[2] w-[min(42%,520px)] -translate-y-1/2 max-[900px]:top-auto max-[900px]:bottom-16 max-[900px]:left-[8%] max-[900px]:w-[min(74%,460px)] max-[900px]:translate-y-0 max-[640px]:left-[48px] max-[640px]:w-[calc(100%-96px)]">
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
        aria-label="Previous Digisaka banner"
        @click="go(active - 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="absolute top-[46%] right-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/95 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Next Digisaka banner"
        @click="go(active + 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="absolute bottom-[74px] left-1/2 z-[3] flex -translate-x-1/2 gap-2 max-[640px]:bottom-[88px]" role="tablist" aria-label="Digisaka banners">
        <button
          v-for="(item, index) in digisakaHeroSlides"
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
            :placeholder="digisakaSearch.placeholder"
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
          <span>{{ digisakaSearch.helper }}</span>
          <span class="mx-1 h-4 w-px bg-[#d5ddd8] max-[640px]:hidden" aria-hidden="true" />
          <span>{{ digisakaSearch.popularLabel }}</span>
          <button
            v-for="item in digisakaSearch.popular"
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
        {{ digisakaIntro.title }}
      </h2>
      <span class="h-[78px] w-[3px] self-center rounded-full bg-[#2f9a45] max-[900px]:hidden" aria-hidden="true" />
      <p class="m-0 self-center text-[15px] leading-[1.5] text-[#2c3330]">{{ digisakaIntro.text }}</p>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-7']">
      <div class="m-0 grid grid-cols-4 gap-3.5 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <article
          v-for="item in digisakaFeatures"
          :key="item.title"
          class="flex min-h-[156px] flex-col items-center rounded-[16px] bg-[#f3f8f3] px-3 py-3 text-center"
        >
          <span class="mb-2 flex size-14 items-center justify-center text-[#2f9a45]" aria-hidden="true">
            <svg v-if="item.icon === 'weather'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <circle cx="24" cy="24" r="8" />
              <path d="M24 10v4M24 34v4M10 24h4M34 24h4M14.2 14.2l2.8 2.8M31 31l2.8 2.8M14.2 33.8l2.8-2.8M31 17l2.8-2.8" stroke-linecap="round" />
              <path d="M28 42h18.5a8.5 8.5 0 0 0 .4-17 11 11 0 0 0-20.6 3.2A7.2 7.2 0 0 0 28 42Z" stroke-linejoin="round" />
            </svg>
            <svg v-else-if="item.icon === 'advisory'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M32 12c-8.4 0-14 6.2-14 14.4V36l-4 6h36l-4-6v-9.6C46 18.2 40.4 12 32 12Z" stroke-linejoin="round" />
              <path d="M27 46.5a5 5 0 0 0 10 0" stroke-linecap="round" />
              <path d="M32 8v4" stroke-linecap="round" />
            </svg>
            <svg v-else-if="item.icon === 'guides'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M12 16.5c6.5-3 13.2-3 20 0v33c-6.8-3-13.5-3-20 0v-33Z" stroke-linejoin="round" />
              <path d="M52 16.5c-6.5-3-13.2-3-20 0v33c6.8-3 13.5-3 20 0v-33Z" stroke-linejoin="round" />
            </svg>
            <svg v-else class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M32 52V30" stroke-linecap="round" />
              <path d="M32 34c-8.5-1-14.5-7.6-15.5-16.5 9.6 1 15.2 7.6 15.5 16.5Z" stroke-linejoin="round" />
              <path d="M32 38c8.5-1 14.5-7.6 15.5-16.5-9.6 1-15.2 7.6-15.5 16.5Z" stroke-linejoin="round" />
              <path d="M22 52h20" stroke-linecap="round" />
            </svg>
          </span>
          <h3 class="m-0 mb-1.5 text-[17px] leading-[1.15] font-extrabold text-[#145c36]">{{ item.title }}</h3>
          <p class="m-0 text-[13.5px] leading-[1.35] whitespace-pre-line text-[#4a554f]">{{ item.text }}</p>
        </article>
      </div>
    </section>

    <section :class="[wrap, 'm-0 grid max-w-none grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-8 p-0 pb-7 max-[900px]:grid-cols-1 max-[900px]:gap-5']">
      <div class="relative aspect-[2.15/1] w-full min-w-0 overflow-hidden rounded-[18px] bg-[#e7f0e4] max-[900px]:aspect-video max-[640px]:aspect-[16/10]">
        <StoryMedia
          :image="digisakaInfo.image"
          :video="digisakaInfo.video"
          :alt="digisakaInfo.alt"
        />
        <div class="absolute top-1/2 right-1 z-[1] flex w-[min(46%,210px)] -translate-y-1/2 flex-col gap-2 max-[640px]:w-[min(58%,190px)]">
          <div
            v-for="chip in digisakaInfo.chips"
            :key="chip.title"
            class="flex items-center gap-2 rounded-[12px] bg-white/95 px-2.5 py-2 shadow-[0_6px_16px_rgb(16_60_32_/_12%)]"
          >
            <span class="flex size-8 shrink-0 items-center justify-center text-[#2f9a45]" aria-hidden="true">
              <svg v-if="chip.icon === 'weather'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
                <circle cx="24" cy="24" r="8" />
                <path d="M24 10v4M10 24h4M14.2 14.2l2.8 2.8M31 17l2.8-2.8" stroke-linecap="round" />
                <path d="M28 42h18.5a8.5 8.5 0 0 0 .4-17 11 11 0 0 0-20.6 3.2A7.2 7.2 0 0 0 28 42Z" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="chip.icon === 'advisory'" class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
                <path d="M32 12c-8.4 0-14 6.2-14 14.4V36l-4 6h36l-4-6v-9.6C46 18.2 40.4 12 32 12Z" stroke-linejoin="round" />
                <path d="M27 46.5a5 5 0 0 0 10 0" stroke-linecap="round" />
              </svg>
              <svg v-else class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
                <path d="M12 16.5c6.5-3 13.2-3 20 0v33c-6.8-3-13.5-3-20 0v-33Z" stroke-linejoin="round" />
                <path d="M52 16.5c-6.5-3-13.2-3-20 0v33c6.8-3 13.5-3 20 0v-33Z" stroke-linejoin="round" />
              </svg>
            </span>
            <span class="min-w-0">
              <span class="block text-[12px] leading-[1.15] font-extrabold text-[#145c36]">{{ chip.title }}</span>
              <span class="block text-[12px] leading-[1.2] text-[#3d4a43]">{{ chip.text }}</span>
            </span>
          </div>
        </div>
      </div>
      <div class="flex min-w-0 flex-col justify-center self-stretch">
        <h2 :class="[heading, 'mb-3 text-[clamp(28px,2.5vw,34px)] leading-[1.08] whitespace-pre-line']">
          {{ digisakaInfo.title }}
        </h2>
        <p class="m-0 text-[16px] leading-[1.55] text-[#2c3330] max-[900px]:leading-[1.5]">{{ digisakaInfo.text }}</p>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
      <div class="m-0 flex w-full items-center justify-between gap-6 rounded-[16px] bg-[#eef6ee] px-7 py-5 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:justify-start max-[900px]:gap-4 max-[900px]:px-5 max-[900px]:py-5">
        <div class="flex min-w-0 items-center gap-5 max-[640px]:flex-col max-[640px]:text-center">
          <span class="flex size-[88px] shrink-0 items-center justify-center text-[#1f8a45] max-[640px]:size-[72px]" aria-hidden="true">
            <svg class="size-full" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3">
              <rect x="16" y="4" width="32" height="56" rx="7" />
              <path d="M26 11h12" stroke-linecap="round" />
              <path d="M32 40c0-9 6.2-14.8 14.5-16.2-1.2 9.2-6.2 14.8-14.5 16.2Z" stroke-linejoin="round" />
              <path d="M32 40c0-7.2-4.6-11.8-11.2-13.2 1 7.2 5 11.8 11.2 13.2Z" stroke-linejoin="round" />
              <circle cx="32" cy="52.5" r="1.7" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <div class="min-w-0">
            <h2 :class="[heading, 'mb-2 text-[22px] leading-[1.1] max-[640px]:text-[20px]']">
              {{ digisakaCta.title }}
            </h2>
            <ul class="m-0 flex list-none flex-col gap-1 p-0">
              <li
                v-for="point in digisakaCta.points"
                :key="point"
                class="m-0 flex items-center gap-2 text-[15px] leading-[1.35] text-[#2c3330] max-[640px]:justify-center"
              >
                <svg class="size-4 shrink-0 text-[#2f9a45]" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M2.5 8.2 6.2 12 13.5 4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>
        </div>
        <span class="h-[78px] w-[3px] shrink-0 rounded-full bg-[#8fbf98] max-[900px]:hidden" aria-hidden="true" />
        <a
          class="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-[10px] bg-[#128046] px-6 py-2.5 text-[15px] font-extrabold tracking-[0.02em] text-white no-underline hover:bg-[#0d6a39] hover:text-white max-[900px]:w-full"
          :href="digisakaCta.to"
          target="_blank"
          rel="noopener"
        >
          {{ digisakaCta.cta }}
        </a>
      </div>
    </section>
  </div>
</template>
