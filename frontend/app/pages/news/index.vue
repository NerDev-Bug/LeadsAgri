<script setup lang="ts">
import { newsCards } from '~/data/content'
import {
  newsCta,
  newsHero,
  newsEvents,
  newsStoriesIntro,
} from '~/data/news-page'

useHead({ title: 'News & Updates | LEADS Agri' })

const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const heading = 'm-0 font-extrabold tracking-[-0.02em] text-[#0d5a34]'
const body = 'm-0 text-[15px] leading-[1.45] text-[#2a3b32]'

function scrollToStories() {
  document.getElementById('latest-stories')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <StudioPageRenderer page-key="news" class="bg-white text-[#1c2b24]">
    <template #news-heading>
      <section class="relative m-0 aspect-[2.85/1] min-h-[300px] w-full max-w-none overflow-hidden bg-[#d7ebf4] p-0 max-[900px]:aspect-[16/10] max-[640px]:aspect-[4/5] max-[640px]:min-h-[480px]">
        <StoryMedia
          :image="newsHero.image"
          :video="newsHero.video"
          :alt="newsHero.alt"
          image-class="object-cover object-[center_62%] max-[640px]:object-[70%_center]"
        />
        <div class="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgb(255_255_255_/_94%)_0%,rgb(255_255_255_/_82%)_28%,rgb(255_255_255_/_28%)_52%,transparent_70%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_12%)_0%,rgb(255_255_255_/_48%)_46%,rgb(255_255_255_/_92%)_100%)]" />
        <div class="absolute top-[14%] left-[6.2%] z-[2] w-[min(54%,700px)] max-[900px]:top-auto max-[900px]:bottom-[72px] max-[900px]:w-[min(82%,520px)] max-[640px]:left-[7%] max-[640px]:w-[calc(100%-14%)]">
          <div class="mb-2.5 flex flex-row flex-nowrap items-center gap-1.5 whitespace-nowrap text-[14px] font-semibold text-[#2f7a45]" aria-label="Breadcrumb">
            <NuxtLink class="inline-flex items-center gap-1 bg-transparent p-0 text-[#2f7a45] no-underline hover:bg-transparent hover:text-[#0d5a34]" to="/">
              <svg class="size-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10.7 2.3a1 1 0 0 0-1.4 0l-7 6.4A1 1 0 0 0 3 10.4V17a1 1 0 0 0 1 1h4.2v-4.2h3.6V18H16a1 1 0 0 0 1-1v-6.6a1 1 0 0 0 .7-1.7l-7-6.4Z" />
              </svg>
              Home
            </NuxtLink>
            <span aria-hidden="true">›</span>
            <span>News</span>
          </div>
          <h1 class="m-0 mb-2 text-[clamp(40px,4.6vw,68px)] leading-[0.96] font-extrabold tracking-[-0.035em] whitespace-nowrap text-[#0b4f2c] max-[640px]:text-[36px] max-[640px]:whitespace-normal">
            {{ newsHero.title }}
          </h1>
          <p class="m-0 mb-2.5 text-[clamp(18px,1.6vw,26px)] leading-[1.22] font-bold whitespace-pre-line text-[#16382a]">
            {{ newsHero.subtitle }}
          </p>
          <p class="m-0 max-w-[42ch] text-[clamp(14px,1.1vw,17px)] leading-[1.38] whitespace-pre-line text-[#2c3330]">
            {{ newsHero.text }}
          </p>
        </div>
        <svg class="pointer-events-none absolute inset-x-0 -bottom-px z-[2] h-[78px] w-full" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 58C180 108 360 18 560 42C780 68 980 96 1180 52C1300 26 1380 30 1440 42V110H0Z" fill="#ffffff" />
          <path d="M0 38C200 92 420 14 680 40C940 66 1160 92 1440 36V62C1160 108 940 86 680 62C420 38 200 108 0 58Z" fill="#3faf45" />
        </svg>
      </section>
    </template>
    <template #news-catalog>
      <section id="latest-stories" :class="[wrap, 'm-0 max-w-none p-0 pt-7 pb-6']">
        <div class="mb-6 flex items-center gap-4">
          <span class="h-[3px] min-w-8 flex-1 rounded-full bg-[#1f8a45]" aria-hidden="true" />
          <div class="text-center">
            <h2 :class="[heading, 'text-[clamp(28px,2.6vw,38px)] leading-[1.05]']">
              {{ newsStoriesIntro.title }}
            </h2>
            <p class="m-0 mt-1 text-[15px] font-semibold text-[#2a3b32]">{{ newsStoriesIntro.subtitle }}</p>
            <p class="m-0 mt-1 text-[14px] text-[#4a554f]">{{ newsStoriesIntro.text }}</p>
          </div>
          <span class="h-[3px] min-w-8 flex-1 rounded-full bg-[#1f8a45]" aria-hidden="true" />
        </div>

        <div class="flex flex-col gap-6">
          <article
            v-for="story in newsCards"
            :key="story.to"
            class="m-0 flex items-stretch gap-5 rounded-[16px] border border-[#e4eee6] bg-white p-4 shadow-[0_8px_22px_rgb(16_60_32_/_8%)] max-[900px]:flex-col max-[900px]:gap-4 max-[640px]:p-3"
          >
            <div class="aspect-[16/9] min-h-[180px] min-w-0 flex-1 overflow-hidden rounded-[14px]">
              <StoryMedia :image="story.image" :alt="story.title" />
            </div>
            <span class="w-[3px] shrink-0 self-stretch rounded-full bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />
            <div class="flex min-w-0 flex-1 flex-col justify-center">
              <h3 class="m-0 mb-2 text-[clamp(22px,2vw,30px)] leading-[1.12] font-extrabold text-[#145c36]">
                <NuxtLink v-bind="studioRecordLink('news', 'news-catalog', story.to)">{{ story.title }}</NuxtLink>
              </h3>
              <p :class="[body, 'mb-3 whitespace-pre-line']">{{ story.text }}</p>
              <p v-if="story.event ?? newsEvents[story.to]" class="m-0 mb-4 flex items-start gap-2 text-[14px] leading-[1.4] whitespace-pre-line text-[#3d4a43]">
                <svg class="mt-0.5 size-[18px] shrink-0 text-[#1f8a45]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
                  <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke-linecap="round" />
                </svg>
                <span>{{ story.event ?? newsEvents[story.to] }}</span>
              </p>
              <NuxtLink
                class="inline-flex min-h-[40px] w-fit items-center justify-center gap-2 rounded-full bg-[#128046] px-5 py-2 text-[14px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white"
                v-bind="studioRecordLink('news', 'news-catalog', story.to)"
              >
                Read More
                <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                  <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </NuxtLink>
            </div>
          </article>
        </div>
      </section>

      <section :class="[wrap, 'm-0 max-w-none p-0 pb-6']">
        <div class="m-0 flex w-full items-center justify-between gap-6 rounded-[16px] bg-[#eef6ee] px-7 py-5 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:justify-start max-[900px]:gap-4 max-[900px]:px-5">
          <div class="flex min-w-0 items-center gap-4 max-[640px]:flex-col max-[640px]:text-center">
            <span class="flex size-[64px] shrink-0 items-center justify-center rounded-full border-2 border-[#1f8a45] text-[#1f8a45]" aria-hidden="true">
              <svg class="size-8" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8">
                <circle cx="32" cy="22" r="8" />
                <circle cx="16" cy="26" r="6" />
                <circle cx="48" cy="26" r="6" />
                <path d="M20 50c1.4-9 6.4-13.5 12-13.5S42.6 41 44 50" stroke-linecap="round" />
                <path d="M8 48c1-6 4-9.5 8.5-9.5 1.4 0 2.7.3 3.8 1" stroke-linecap="round" />
                <path d="M56 48c-1-6-4-9.5-8.5-9.5-1.4 0-2.7.3-3.8 1" stroke-linecap="round" />
              </svg>
            </span>
            <div class="min-w-0">
              <h2 :class="[heading, 'mb-1 text-[22px] leading-[1.1] max-[640px]:text-[20px]']">
                {{ newsCta.title }}
              </h2>
              <p :class="[body, 'whitespace-pre-line']">{{ newsCta.text }}</p>
            </div>
          </div>
          <span class="h-[52px] w-[3px] shrink-0 rounded-full bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />
          <button
            class="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#128046] px-6 py-2.5 text-[15px] font-extrabold text-white hover:bg-[#0d6a39] max-[900px]:w-full"
            type="button"
            @click="scrollToStories"
          >
            {{ newsCta.cta }}
            <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M9.25 6.5 14.75 12 9.25 17.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </section>
    </template>
  </StudioPageRenderer>
</template>
