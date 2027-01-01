<script setup lang="ts">
import { websiteDestination } from '~/utils/siteFocus'
import {
  asset,
  builderLayout,
  crops,
  dealerIntro,
  farmers,
  farmerVideos,
  facebookReels,
  manualReels,
  findProduct,
  homeBands,
  newsCards,
  newsIntro,
  reelId,
  seedsIntro,
  solutions,
  studio,
  tips,
  tipsIntro,
} from '~/data/content'

const card = 'card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]'
const picture = 'transition duration-500 group-hover:scale-[1.06]'
const action = 'btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0 max-[1100px]:px-3.5 max-[1100px]:py-2.5 max-[1100px]:text-[15px]'
const section = 'animate-rise max-[560px]:px-[5%] max-[560px]:py-7'
const farmerVideoOffset = ref(0)
const stories = computed(() => {
  const fields = studio.pages.home.fields
  const originals = farmerVideos.map(video => ({
    ...video, href: websiteDestination(fields[video.imageKey + 'Url']) || video.href,
  }))
  const selected = new Map([...originals, ...manualReels].map(video => [reelId(video.href), video]))
  const feed = facebookReels.map(video => selected.get(reelId(video.href)) || video)
  const seen = new Set<string>()
  return [...feed, ...manualReels, ...originals].filter(video => {
    const id = reelId(video.href)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  }).map(video => ({
    ...video, caption: fields[video.imageKey + 'Title'] || (video.imageKey.startsWith('manualReel-') ? video.title : ''),
  }))
})
const displayedFarmerVideos = computed(() => {
  const videos = stories.value
  return [...videos.slice(farmerVideoOffset.value), ...videos.slice(0, farmerVideoOffset.value)].slice(0, 5)
})

function fallbackCover(event: Event, fallback: string) {
  const image = event.currentTarget as HTMLImageElement
  if (image.getAttribute('src') !== fallback) image.src = fallback
}

function rotateFarmerVideos(direction: number) {
  const count = stories.value.length
  if (count) farmerVideoOffset.value = (farmerVideoOffset.value + direction + count) % count
}

// Render in the saved order so keyboard navigation follows the visible page.
const visibleSections = computed(() => {
  const extra = new Map(studio.pages.home.structure.map(block => [block.id, block] as const))
  return builderLayout.map(key => ({ key, block: extra.get(key) })).filter(item => !item.block?.hidden)
})
</script>

<template>
  <div class="homepage flex flex-col">
    <template v-for="({ key, block }, index) in visibleSections" :key="key">
      <HeroCarousel
        v-if="key === 'hero'"
        data-studio-block="home-hero" data-studio-block-type="homeHero" data-studio-block-page="home"
      />
      <SearchPanel
        v-else-if="key === 'search'" :class="{ 'search-standalone': visibleSections[index - 1]?.key !== 'hero' }"
        id="search" data-studio-block="home-search" data-studio-block-type="homeSearch" data-studio-block-page="home"
      />
      <div v-else class="homebg contents">
        <div
          v-if="block" class="studio-block-host" :id="'section-' + block.id"
          :data-studio-block="block.id" :data-studio-block-type="block.type" data-studio-block-page="home"
        >
          <StudioBlockRenderer :block="block" page-key="home" />
          <StudioShapes page-key="home" :block-id="block.id" />
        </div>
        <section v-else-if="key === 'solutions'"
          id="solutions-by-crop"
          class="homecrop max-[639px]:grid-cols-1 max-[639px]:h-auto min-[640px]:grid-cols-[minmax(0,22fr)_minmax(0,78fr)]! min-[640px]:pb-0!"
          data-studio-block="home-solutions"
          data-studio-block-type="homeSolutions"
          data-studio-block-page="home"
          :class="section"
        >
          <div>
            <h2 class="max-[1100px]:text-[clamp(24px,3vw,40px)]">{{ solutions.title }}</h2>
            <p class="max-[639px]:text-[15px] min-[640px]:max-[1100px]:text-[clamp(10px,1.35vw,15px)]">{{ solutions.text }}</p>
          </div>
          <div class="tiles cropgrid min-[640px]:grid-cols-6 max-[639px]:grid-cols-2">
            <NuxtLink v-for="crop in crops" :key="crop.to" :class="card" :to="crop.homeTo || crop.to">
              <img :class="[picture, 'aspect-[0.9/1]! h-auto! w-full! object-cover']" :src="crop.image" :alt="crop.homeTitle || crop.title">
              <div class="inside flex items-center justify-between gap-1 px-1 py-1.5">
                <b class="min-w-0 flex-1 text-[12px] leading-[1.15] font-bold break-words text-[#08733e] min-[640px]:text-[10px] min-[1101px]:text-[13px]">{{ crop.homeTitle || crop.title }}</b>
                <span class="flex size-[18px] shrink-0 items-center justify-center rounded-full border border-[#b7d6bc] bg-white text-[12px] leading-none text-[#08733e] min-[640px]:size-[16px] min-[640px]:text-[10px] min-[1101px]:size-5 min-[1101px]:text-[12px]" aria-hidden="true">›</span>
              </div>
            </NuxtLink>
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'seeds'"
          id="hybrid-rice-seeds"
          class="wideband max-[1100px]:h-auto max-[1100px]:grid-cols-1 max-[1100px]:bg-cover! max-[1100px]:bg-center! min-[1101px]:pt-[3.1vw]! min-[1101px]:pb-[3.1vw]! min-[1101px]:pl-[7.5%]!"
          data-studio-block="home-seeds"
          data-studio-block-type="homeSeeds"
          data-studio-block-page="home"
          :style="{ backgroundImage: `url(${studio.theme.seedBand || asset('seedField')})` }"
        >
          <div class="relative z-10 min-[1101px]:mt-[1.8vw]">
            <h2>{{ seedsIntro.title }}</h2>
            <p class="min-[1101px]:max-w-[360px]">{{ seedsIntro.text }}</p>
            <NuxtLink class="inline-flex items-center gap-2 rounded-tl-[18px] rounded-br-[18px]" :class="action" :to="studio.pages.home.fields.seedsCtaTo">
              {{ seedsIntro.cta }}
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
          </div>
          <div class="relative z-10 grid grid-cols-3 items-end min-[1101px]:h-full min-[1101px]:gap-[.7vw] min-[1101px]:pt-0 min-[1101px]:pr-[1vw] min-[1101px]:pb-[1vw] min-[1101px]:pl-[3vw] min-[1101px]:translate-y-[.8vw]">
            <img
              class="w-full object-cover object-bottom drop-shadow-[0_10px_12px_#16391d2e] min-[1101px]:h-[26.4vw] min-[1101px]:translate-y-[.43vw] max-[1100px]:h-[27vw]! max-[1100px]:min-h-[180px] max-[1100px]:max-h-[300px] max-[1100px]:object-contain!"
              v-if="findProduct('/hybrid-rice-seeds/jackpot-102')" data-studio-field="seedJackpot" :src="studio.pages.home.fields.seedJackpot || asset('seedJackpot')"
              alt="JACKPOT 102 hybrid rice seeds"
            >
            <img
              class="w-full object-cover object-bottom drop-shadow-[0_10px_12px_#16391d2e] min-[1101px]:h-[27vw] max-[1100px]:h-[27vw]! max-[1100px]:min-h-[180px] max-[1100px]:max-h-[300px] max-[1100px]:object-contain!"
              v-if="findProduct('/hybrid-rice-seeds/lav-777')" data-studio-field="seedLav" :src="studio.pages.home.fields.seedLav || asset('seedLav')"
              alt="LAV 777 hybrid rice seeds"
            >
            <img
              class="w-full object-cover object-bottom drop-shadow-[0_10px_12px_#16391d2e] min-[1101px]:h-[27vw] min-[1101px]:translate-y-[.55vw] max-[1100px]:h-[27vw]! max-[1100px]:min-h-[180px] max-[1100px]:max-h-[300px] max-[1100px]:object-contain!"
              v-if="findProduct('/hybrid-rice-seeds/leads-143')" data-studio-field="seedLeads143" :src="studio.pages.home.fields.seedLeads143 || asset('seedLeads143')"
              alt="LEADS 143 hybrid rice seeds"
            >
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'tips'" id="kaagapay-tips" class="tipband max-[1100px]:h-auto max-[1100px]:min-h-0" data-studio-block="home-tips" data-studio-block-type="homeTips" data-studio-block-page="home" :class="section" :style="{ backgroundImage: `url(${studio.theme.tipsBand || asset('tipbg')})` }">
          <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ tipsIntro.title }}</h2>
          <p class="max-[1100px]:max-w-none max-[1100px]:text-[15px]">{{ tipsIntro.text }}</p>
          <div class="tiles tipsgrid max-[1100px]:w-full max-[1100px]:grid-cols-3 max-[860px]:grid-cols-2">
            <NuxtLink v-for="tip in tips" :key="tip.to" :class="card" :to="tip.homeTo || tip.to">
              <img :class="picture" :src="tip.image" :alt="tip.title">
              <div class="inside">
                <b>{{ tip.title }}</b>
                <p class="max-[1100px]:text-[15px]">{{ tip.text }}</p>
                <span class="chev">›</span>
              </div>
            </NuxtLink>
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'digisaka'" id="digisaka" class="reference-band animate-rise" data-studio-block="home-digisaka" data-studio-block-type="homeDigisaka" data-studio-block-page="home">
          <img :src="studio.theme.digisakaBand || homeBands[1]" alt="More farming information at Digisaka. Download Digisaka">
          <a
            class="reference-hit top-[57.8%] left-[5.7%] h-[9%] w-[14.2%] transition-colors duration-200 hover:bg-white/15"
            :href="studio.pages.home.fields.digisakaTo || 'https://digisaka.app'"
            target="_blank"
            rel="noopener"
            aria-label="Download Digisaka"
          />
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'farmers'" id="real-farmers" class="homecrop scroll-mt-24 grid-cols-[32%_68%] max-[1100px]:grid-cols-1 max-[1100px]:h-auto min-[1101px]:pb-[1vw]!" data-studio-block="home-farmers" data-studio-block-type="homeFarmers" data-studio-block-page="home" :class="section">
          <div class="farmer-copy">
            <h2 class="max-w-[500px] text-[clamp(32px,3.2vw,48px)] leading-[1.2] font-extrabold">{{ farmers.title }}</h2>
            <p class="max-w-[440px] text-[clamp(16px,1.65vw,24px)] leading-[1.3]">{{ farmers.text }}</p>
            <a
              class="mt-6 inline-flex items-center gap-3 rounded-tl-[18px] rounded-br-[18px] bg-[#08733e] px-4 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#07552e]"
              :href="websiteDestination(studio.pages.home.fields.farmersCtaUrl)"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ studio.pages.home.fields.farmersCta }}
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
          </div>
          <div class="farmer-carousel relative min-w-0">
            <button
              class="absolute top-1/2 left-[-1.5vw] z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#e2f0e5] p-0 text-[#08733e] transition-colors hover:bg-[#cfe7d4] max-[860px]:hidden"
              type="button"
              aria-label="Previous farmer stories"
              :class="{ 'max-[860px]:flex!': stories.length > 5 }"
              @click="rotateFarmerVideos(-1)"
            >
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m12.5 4.5-5.5 5.5 5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <div
              id="farmer-videos"
              class="videorow grid grid-cols-5 gap-2 pl-4 max-[1100px]:grid-cols-3 max-[860px]:grid-flow-col max-[860px]:auto-cols-[46%] max-[860px]:grid-cols-none max-[860px]:snap-x max-[860px]:snap-mandatory max-[860px]:overflow-x-auto max-[860px]:pb-2 max-[860px]:pl-0 min-[1101px]:mb-0!"
            >
            <a
              v-for="video in displayedFarmerVideos"
              :key="video.imageKey"
              :data-studio-field="video.imageKey"
              :class="[card, 'relative group max-[860px]:snap-start']"
              :href="video.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="video.caption || video.title || 'Farmer story'"
            >
              <img
                class="videothumb block! w-full! h-auto! aspect-[9/16]! object-cover! transition duration-300 group-hover:brightness-105"
                :data-studio-field="video.imageKey" :src="studio.pages.home.fields[video.imageKey] || video.image"
                @error="fallbackCover($event, video.image)"
                alt=""
                aria-hidden="true"
              >
              <span
                v-if="video.caption"
                class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent px-2 pt-6 pb-3 text-sm font-semibold text-white"
              >{{ video.caption }}</span>
            </a>
            </div>
            <button
              class="absolute top-1/2 right-[-2.5vw] z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#e2f0e5] p-0 text-[#08733e] transition-colors hover:bg-[#cfe7d4] max-[860px]:hidden"
              type="button"
              aria-label="Next farmer stories"
              :class="{ 'max-[860px]:flex!': stories.length > 5 }"
              @click="rotateFarmerVideos(1)"
            >
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'dealer'" id="find-a-dealer"
          class="dealerband bg-[length:100%_100%] grid-cols-[32%_30%_35%] max-[1100px]:h-[34vw] max-[1100px]:grid-cols-[32%_30%_35%] max-[760px]:h-auto max-[760px]:min-h-[620px] max-[760px]:grid-cols-1 max-[760px]:overflow-x-clip"
          data-studio-block="home-dealer"
          data-studio-block-type="homeDealer"
          data-studio-block-page="home"
          :class="section"
          :style="{ backgroundImage: `url(${studio.theme.dealerBand || asset('dealerbg')})` }"
        >
          <div class="min-[1101px]:self-start min-[1101px]:mt-[4vw]">
            <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ dealerIntro.title }}</h2>
            <p class="max-[1100px]:text-[15px]">{{ dealerIntro.text }}</p>
            <NuxtLink class="rounded-tl-[18px] rounded-br-[18px]" :class="[action, 'inline-flex items-center gap-2']" :to="studio.pages.home.fields.dealerCtaTo">
              {{ dealerIntro.cta }}
              <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
          </div>
          <div class="relative isolate flex h-[25vw] w-full items-center justify-center max-[760px]:h-[200px]">
            <span class="pointer-events-none absolute z-0 inset-x-[-20%] top-[5%] h-[90%] rounded-[50%] bg-white/75 blur-3xl" aria-hidden="true" />
            <img class="relative z-10 h-full w-full object-contain" data-studio-field="map" :src="studio.pages.home.fields.map || asset('map')" alt="Map of the Philippines with dealer location pins">
          </div>
          <div class="dealer-finder relative z-20 mt-[5vw] w-full max-w-[410px] self-start rounded-2xl bg-white px-5 py-5 shadow-[0_6px_20px_#17381f1a]">
            <b class="block max-w-[150px] text-[14px] leading-[1.3] font-semibold text-[#08733e]">{{ studio.pages.home.fields.dealerSelect }}</b>
            <NuxtLink
              class="mt-3 flex min-h-11 items-center gap-3 rounded-full bg-white px-5 text-[12px] text-[#222] shadow-[0_2px_12px_#00000012] transition-shadow hover:shadow-[0_4px_14px_#00000020]"
              data-studio-field="dealerChoose" :to="studio.pages.home.fields.dealerChooseTo"
            >
              <svg class="size-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.25" stroke="currentColor" stroke-width="2.2" />
                <path d="m12.5 12.5 4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
              </svg>
              <span>{{ studio.pages.home.fields.dealerChoose }}</span>
            </NuxtLink>
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>

        <section v-else-if="key === 'news'"
          id="news"
          data-studio-block="home-news"
          data-studio-block-type="homeNews"
          data-studio-block-page="home"
          :class="[section, 'pb-0!', index === visibleSections.length - 1 ? 'min-[761px]:mb-[-5vw]!' : '']"
        >
          <div class="mb-3 flex items-start justify-between gap-6 max-[560px]:items-end">
            <div>
              <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ newsIntro.title }}</h2>
              <p class="max-[1100px]:text-[15px]">{{ newsIntro.text }}</p>
            </div>
            <NuxtLink
              class="inline-flex shrink-0 items-center gap-2 pt-1 text-[15px] font-semibold text-[#08733e] transition-colors hover:text-[#07552e] max-[560px]:text-[13px]"
              :to="studio.pages.home.fields.viewAllNewsTo"
            >
              {{ studio.pages.home.fields.viewAllNews }}
              <span class="flex size-6 items-center justify-center rounded-full bg-[#e2f0e5]">
                <svg class="block size-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M7.25 4.5 12.75 10l-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
            </NuxtLink>
          </div>
          <div class="tiles newsgrid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
            <NuxtLink v-for="article in newsCards" :key="article.to" :class="card" v-bind="studioRecordLink('home', 'home-news', article.to)">
              <img :class="[picture, 'h-auto! aspect-[2.2/1]! max-[560px]:aspect-[3/2]!']" :src="article.image" :alt="article.title">
              <div class="inside flex min-h-11 items-center justify-between gap-2">
                <b class="line-clamp-2 text-[11px] leading-tight font-bold uppercase">{{ article.title }}</b>
                <span class="shrink-0 text-xl leading-none text-[#08733e]">›</span>
              </div>
            </NuxtLink>
          </div>
          <StudioShapes page-key="home" :block-id="'home-' + key" />
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* The original search box overlaps the banner only when the two are adjacent. */
.search-standalone { margin-block: clamp(1rem, 3vw, 3rem); }
</style>
