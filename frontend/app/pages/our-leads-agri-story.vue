<script setup lang="ts">
import {
  storyCta,
  storyFeature,
  storyFocus,
  storyHeroSlides,
  storyJourney,
  storyPartnership,
  storyValues,
} from '~/data/story-page'

useHead({ title: 'Our LEADS Agri Story | LEADS Agri' })

const active = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const slide = computed(() => storyHeroSlides[active.value] || storyHeroSlides[0])
const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'
const body = 'm-0 text-[15px] leading-[1.45] text-[#2a3b32]'
const action = 'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#128046] px-[18px] py-2.5 text-[15px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white'

function go(index: number) {
  const total = storyHeroSlides.length || 1
  active.value = (index + total) % total
}

function start() {
  stop()
  if (storyHeroSlides.length < 2) return
  timer = setInterval(() => go(active.value + 1), 6500)
}

function stop() {
  if (timer) clearInterval(timer)
}

function watchStory() {
  document.getElementById('our-story')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

onMounted(start)
onUnmounted(stop)
</script>

<template>
  <div class="bg-white text-[#1c2b24]">
    <section
      class="relative m-0 aspect-[3.15/1] min-h-[280px] w-full max-w-none overflow-hidden bg-[#e7f3ea] p-0 max-[900px]:aspect-[16/10] max-[640px]:aspect-[4/5] max-[640px]:min-h-[420px]"
      aria-roledescription="carousel"
      aria-label="Our LEADS Agri Story"
      @mouseenter="stop"
      @mouseleave="start"
    >
      <div
        v-for="(item, index) in storyHeroSlides"
        :key="item.title"
        class="absolute inset-0 transition-opacity duration-700 max-[640px]:after:pointer-events-none max-[640px]:after:absolute max-[640px]:after:inset-x-0 max-[640px]:after:bottom-0 max-[640px]:after:z-[1] max-[640px]:after:h-[62%] max-[640px]:after:bg-[linear-gradient(transparent,rgb(255_255_255_/_88%))] max-[640px]:after:content-['']"
        :class="index === active ? 'z-[1] opacity-100' : 'opacity-0'"
        :aria-hidden="index !== active"
      >
        <img
          v-if="item.image"
          class="h-full w-full object-cover object-center max-[640px]:object-[28%_center]"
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
          v-if="!item.image.endsWith('banner-1.webp')"
          class="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_90%_130%_at_0%_46%,rgb(255_255_255_/_96%)_0%,rgb(255_255_255_/_78%)_32%,rgb(255_255_255_/_34%)_56%,transparent_78%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_22%)_0%,rgb(255_255_255_/_48%)_40%,rgb(255_255_255_/_92%)_100%)]"
          aria-hidden="true"
        />
        <div class="absolute top-[46%] left-[8%] z-[2] w-[min(38%,460px)] -translate-y-1/2 max-[900px]:top-auto max-[900px]:bottom-16 max-[900px]:left-[7%] max-[900px]:w-[min(70%,420px)] max-[900px]:translate-y-0 max-[640px]:left-[52px] max-[640px]:w-[calc(100%-88px)]">
          <h1 class="m-0 mb-2 text-[clamp(32px,3.6vw,58px)] leading-[0.98] font-extrabold tracking-[-0.03em] whitespace-pre-line text-[#0d4f32] max-[640px]:text-[32px]">
            {{ item.title }}
          </h1>
          <p class="m-0 mb-2 text-[clamp(14px,1.25vw,20px)] leading-[1.25] font-bold whitespace-pre-line text-[#16382a]">
            {{ item.subtitle }}
          </p>
          <p class="m-0 max-w-[34ch] text-[clamp(13px,1.05vw,17px)] leading-[1.35] text-[#24362c]">
            {{ item.text }}
          </p>
        </div>
      </div>

      <button
        class="absolute top-[46%] left-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Previous story banner"
        @click="go(active - 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M14.75 6.5 9.25 12 14.75 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="absolute top-[46%] right-[1.4%] z-[3] flex size-[42px] -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-0 text-[#1d6b3c] shadow-[0_4px_14px_rgb(0_40_20_/_12%)]"
        type="button"
        aria-label="Next story banner"
        @click="go(active + 1)"
      >
        <svg class="block size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="absolute bottom-7 left-1/2 z-[3] flex -translate-x-1/2 gap-2" role="tablist" aria-label="Story banners">
        <button
          v-for="(item, index) in storyHeroSlides"
          :key="item.title + index"
          class="size-2.5 rounded-full border-[1.5px] border-white p-0"
          :class="index === active ? 'bg-white' : 'bg-white/55'"
          type="button"
          :aria-label="`Show ${item.title}`"
          :aria-selected="index === active"
          @click="go(index)"
        />
      </div>
      <svg class="pointer-events-none absolute inset-x-0 -bottom-px z-[2] h-[54px] w-full" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 42C180 88 360 8 540 36C760 70 980 78 1180 40C1300 16 1380 22 1440 34V90H0Z" fill="#ffffff" />
        <path d="M0 58C220 96 420 28 640 52C860 76 1080 84 1260 48C1340 32 1400 36 1440 46V90H0Z" fill="#1f8a45" opacity="0.18" />
      </svg>
      <span class="sr-only">{{ slide?.title }}</span>
    </section>

    <section :class="[wrap, 'm-0 grid max-w-none grid-cols-[minmax(250px,0.92fr)_auto_minmax(0,1.35fr)] items-center gap-x-8 gap-y-4 p-0 pt-8 pb-3 max-[900px]:grid-cols-1']">
      <h2 :class="[heading, 'pl-[6%] text-[clamp(28px,3vw,42px)] leading-[1.05] whitespace-pre-line max-[900px]:pl-0']">
        {{ storyPartnership.title }}
      </h2>
      <span class="h-[72px] w-px self-center bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />
      <p :class="[body, 'self-center pr-[2%] max-[900px]:pr-0']">{{ storyPartnership.text }}</p>
    </section>

    <section
      id="our-story"
      :class="[wrap, 'm-0 grid max-w-none grid-cols-[minmax(0,1.28fr)_minmax(250px,0.72fr)] items-center gap-x-8 gap-y-6 p-0 pt-3 pb-6 max-[900px]:grid-cols-1']"
    >
      <div class="aspect-[2.9/1] min-h-[168px] overflow-hidden rounded-[16px] max-[640px]:aspect-video">
        <StoryMedia
          :image="storyFeature.image"
          :video="storyFeature.video"
          :alt="storyFeature.alt"
          playable
        />
      </div>
      <div class="self-center">
        <h2 :class="[heading, 'mb-2 text-[clamp(26px,2.4vw,34px)] leading-[1.1]']">
          {{ storyFeature.title }}
        </h2>
        <p :class="[body, 'mb-4 max-w-[36ch]']">{{ storyFeature.text }}</p>
        <button :class="action" type="button" @click="watchStory">
          {{ storyFeature.cta }}
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-7']">
      <div class="rounded-[18px] bg-[#e6f3e7] px-4 pt-5 pb-4 max-[640px]:px-3">
        <h2 :class="[heading, 'mb-4 px-2 text-[clamp(24px,2.2vw,30px)] leading-[1.1]']">
          {{ storyFocus.title }}
        </h2>
        <div class="grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
          <article
            v-for="item in storyFocus.items"
            :key="item.title"
            class="rounded-[14px] bg-[#f4faf3] px-3 pt-4 pb-4 text-center"
          >
            <span class="mx-auto mb-2.5 flex size-[58px] items-center justify-center text-[#3dae4f]" aria-hidden="true">
              <svg v-if="item.icon === 'crop'" class="size-full" viewBox="0 0 64 64" fill="currentColor">
                <path d="M29.2 56V34.2C27.4 25.6 21.2 19.6 12 17.4c1.6 10.2 7.4 16.6 17.2 18.6Z" />
                <path d="M34.8 56V31.4c1.8-9.6 8.8-16.2 19.2-17.8-1.8 11.2-8.6 18.2-19.2 20.2Z" />
                <rect x="29.4" y="32" width="5.2" height="24" rx="2.2" />
              </svg>
              <svg v-else-if="item.icon === 'community'" class="size-full" viewBox="0 0 64 64" fill="currentColor">
                <circle cx="32" cy="18" r="8" />
                <circle cx="15.5" cy="22" r="6" />
                <circle cx="48.5" cy="22" r="6" />
                <path d="M18 50c1.4-9.2 6.6-14 14-14s12.6 4.8 14 14H18Z" />
                <path d="M6 48c1-6.4 4.2-10 9.2-10 1.6 0 3 .4 4.2 1.1C16.6 42.2 15 45.6 14.4 50H6Z" />
                <path d="M58 48c-1-6.4-4.2-10-9.2-10-1.6 0-3 .4-4.2 1.1C47.4 42.2 49 45.6 49.6 50H58Z" />
              </svg>
              <svg v-else-if="item.icon === 'growth'" class="size-full" viewBox="0 0 64 64" fill="currentColor">
                <rect x="12" y="34" width="8" height="16" rx="1.4" />
                <rect x="26" y="26" width="8" height="24" rx="1.4" />
                <rect x="40" y="18" width="8" height="32" rx="1.4" />
                <path d="M16 24.5 38.5 12l3.2 4.2 3.4-8.2 8.2 3.2-3.2 8.4-4.4-1.8-20.2 12.2-3.5-4.5Z" />
              </svg>
              <svg v-else class="size-full" viewBox="0 0 64 64" fill="currentColor">
                <path d="M34.2 24.5c-.8-5.2 1.8-9.4 6.8-11.4-.6 4.6-2.6 7.8-5.6 9.8 2.8.6 5.6.2 8.2-1.2-1.8 4.2-5.2 6.6-9.6 7.2-.4-1.4-.4-3 .2-4.4Z" />
                <path d="M31.6 26.2c.2-3.8 2.2-6.4 5.6-7.8-.2 3.4-1.6 5.8-3.8 7.4 1.8.4 3.4.1 5-.8-1.2 3-3.4 4.6-6.4 5.1-.4-1.2-.5-2.6-.4-3.9Z" />
                <path d="M11.5 41.2c3.4-1.4 6.2-5.2 7.4-9.4.7-2.2 3-3.2 5-2.1 1.3.7 1.8 2.3 1.2 3.7l-1.6 4.2 10.4-1.6c2.6-.4 5 1.4 5.4 4l.3 2.1 7.2-1.8c2.3-.6 4.6 1 4.9 3.3.3 2-.9 3.9-2.8 4.6L34.8 53c-3.8 1.3-8 .6-11.1-1.8l-8.2-6.2c-2.2-1.6-2.8-4-4-3.8Z" />
                <path d="M22.8 36.8c1.2-3.4 2.2-6.8 2.6-9.6.3-2 2.2-3.3 4.1-2.8 1.7.4 2.7 2.1 2.3 3.8l-1.4 7.4-7.6 1.2Z" />
              </svg>
            </span>
            <h3 class="m-0 mb-1.5 text-[17px] leading-[1.15] font-extrabold whitespace-pre-line text-[#145c36]">{{ item.title }}</h3>
            <p class="m-0 text-[14px] leading-[1.35] whitespace-pre-line text-[#3d4742]">{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-7']">
      <h2 :class="[heading, 'mb-2 text-[clamp(26px,2.4vw,34px)] leading-[1.1]']">
        {{ storyJourney.title }}
      </h2>
      <p :class="[body, 'mb-5 max-w-[62ch]']">{{ storyJourney.text }}</p>
      <ol class="m-0 grid list-none grid-cols-4 gap-3 p-0 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <li
          v-for="(item, index) in storyJourney.items"
          :key="item.year"
          class="relative pt-2 text-center"
          :class="index < storyJourney.items.length - 1 ? 'after:absolute after:top-9 after:left-[calc(50%+34px)] after:h-[3px] after:w-[calc(100%-68px)] after:bg-[#1f8a45] after:content-[\'\'] max-[900px]:after:hidden' : ''"
        >
          <span class="mx-auto mb-2 flex size-[58px] items-center justify-center rounded-full border-2 border-[#1f8a45] bg-white text-[#1f8a45]" aria-hidden="true">
            <svg v-if="item.icon === 'sprout'" class="size-8" viewBox="0 0 48 48" fill="none">
              <path d="M24 38V22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              <path d="M24 24c-6-1-10-5-11-11 7 1 11 5 11 11Z" stroke="currentColor" stroke-width="2.4" />
              <path d="M24 27c6-1 10-5 11-11-7 1-11 5-11 11Z" stroke="currentColor" stroke-width="2.4" />
            </svg>
            <svg v-else-if="item.icon === 'community'" class="size-8" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="16" r="5" stroke="currentColor" stroke-width="2.4" />
              <circle cx="14" cy="19" r="3.5" stroke="currentColor" stroke-width="2.4" />
              <circle cx="34" cy="19" r="3.5" stroke="currentColor" stroke-width="2.4" />
              <path d="M15 36c1.2-6 4.4-9 9-9s7.8 3 9 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
            <svg v-else-if="item.icon === 'partner'" class="size-8" viewBox="0 0 48 48" fill="none">
              <path d="M8 26c3-3 6-4 9-3l4 3 4-4c3-1 6 0 8 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M14 28c2 4 5 6 10 6s8-2 10-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
            <svg v-else class="size-8" viewBox="0 0 48 48" fill="none">
              <path d="M12 30c4-1 7-4 8-8 2 5 6 8 12 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              <path d="M24 34c-1-6 1-11 6-14 0 5 3 8 7 9-4 2-6 5-7 9-2-1-4-2-6-4Z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="mb-1.5 inline-flex min-w-16 items-center justify-center rounded-full bg-[#1f8a45] px-3 py-[3px] text-[13px] font-bold text-white">
            {{ item.year }}
          </span>
          <h3 class="m-0 mb-1 text-[16px] font-extrabold text-[#145c36]">{{ item.title }}</h3>
          <p :class="[body, 'mx-auto max-w-[22ch]']">{{ item.text }}</p>
        </li>
      </ol>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-7']">
      <h2 :class="[heading, 'mb-2 text-[clamp(26px,2.4vw,34px)] leading-[1.1]']">
        {{ storyValues.title }}
      </h2>
      <p :class="[body, 'mb-4 max-w-[62ch]']">{{ storyValues.text }}</p>
      <div class="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <article
          v-for="item in storyValues.items"
          :key="item.title"
          class="overflow-hidden rounded-[14px] bg-white shadow-[0_8px_22px_rgb(16_60_32_/_8%)]"
        >
          <div class="aspect-[16/8.4] min-h-[140px]">
            <StoryMedia
              :image="item.image"
              :video="item.video"
              :alt="item.alt"
              :image-class="item.title === 'Progress' ? 'object-[center_28%]' : ''"
            />
          </div>
          <div class="flex items-start justify-center gap-2.5 px-3.5 pt-3 pb-4">
            <span class="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-[#e7f4e6] text-[#2f9a45]" aria-hidden="true">
              <svg v-if="item.icon === 'leaf'" class="size-[26px]" viewBox="0 0 64 64" fill="currentColor">
                <path d="M29.2 56V34.2C27.4 25.6 21.2 19.6 12 17.4c1.6 10.2 7.4 16.6 17.2 18.6Z" />
                <path d="M34.8 56V31.4c1.8-9.6 8.8-16.2 19.2-17.8-1.8 11.2-8.6 18.2-19.2 20.2Z" />
                <rect x="29.4" y="32" width="5.2" height="24" rx="2.2" />
              </svg>
              <svg v-else class="size-[28px]" viewBox="0 0 64 64" fill="currentColor">
                <circle cx="32" cy="18" r="8" />
                <circle cx="15.5" cy="22" r="6" />
                <circle cx="48.5" cy="22" r="6" />
                <path d="M18 50c1.4-9.2 6.6-14 14-14s12.6 4.8 14 14H18Z" />
                <path d="M6 48c1-6.4 4.2-10 9.2-10 1.6 0 3 .4 4.2 1.1C16.6 42.2 15 45.6 14.4 50H6Z" />
                <path d="M58 48c-1-6.4-4.2-10-9.2-10-1.6 0-3 .4-4.2 1.1C47.4 42.2 49 45.6 49.6 50H58Z" />
              </svg>
            </span>
            <div>
              <h3 class="m-0 mb-1 text-[16px] font-extrabold text-[#145c36]">{{ item.title }}</h3>
              <p :class="body">{{ item.text }}</p>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-3']">
      <div class="m-0 grid grid-cols-[auto_auto_auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-[14px] bg-[#e7f3e7] px-4 py-4 max-[900px]:grid-cols-1">
        <span class="flex size-[58px] items-center justify-center rounded-full border-2 border-[#1f8a45] text-[#1f8a45]" aria-hidden="true">
          <svg class="h-[34px] w-[42px]" viewBox="0 0 640 512" fill="currentColor">
            <path d="M323.4 85.2l-96.8 78.4c-16.1 13-19.2 36.4-7 53.1c12.9 17.8 38 21.3 55.3 7.8l99.3-77.2c7-5.4 17-4.2 22.5 2.8s4.2 17-2.8 22.5l-20.9 16.2L550.2 352H592c26.5 0 48-21.5 48-48V176c0-26.5-21.5-48-48-48H516h-4-.7l-3.9-2.5L434.8 79c-15.3-9.8-33.2-15-51.4-15c-21.8 0-43 7.5-60 21.2zm22.8 124.4l-51.7 40.2C263 274.4 217.3 268 193.7 235.6c-22.2-30.5-16.6-73.1 12.7-96.8l83.2-67.3c-11.6-4.9-24.1-7.4-36.8-7.4C234 64 215.7 69.6 200 80l-72 48H48c-26.5 0-48 21.5-48 48V304c0 26.5 21.5 48 48 48H156.2l91.4 83.4c19.6 17.9 49.9 16.5 67.8-3.1c5.5-6.1 9.2-13.2 11.1-20.6l17 15.6c19.5 17.9 49.9 16.6 67.8-2.9c4.5-4.9 7.8-10.6 9.9-16.5c19.4 13 45.8 10.3 62.1-7.5c17.9-19.5 16.6-49.9-2.9-67.8l-134.2-123z" />
          </svg>
        </span>
        <h2 :class="[heading, 'text-[22px] leading-[1.1] whitespace-pre-line']">
          {{ storyCta.title }}
        </h2>
        <span class="min-h-[52px] w-px self-stretch bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />
        <ul class="m-0 list-none p-0">
          <li
            v-for="point in storyCta.points"
            :key="point"
            :class="[body, 'flex items-start gap-2']"
          >
            <span class="font-extrabold text-[#1f8a45]" aria-hidden="true">✓</span>
            <span>{{ point }}</span>
          </li>
        </ul>
        <NuxtLink :class="[action, 'max-[900px]:justify-self-start']" :to="storyCta.to">
          {{ storyCta.cta }}
          <span aria-hidden="true">›</span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
