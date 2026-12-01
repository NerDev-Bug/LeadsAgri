<script setup lang="ts">
import {
  asset,
  crops,
  dealerIntro,
  farmers,
  farmerVideos,
  homeBands,
  newsCards,
  newsIntro,
  solutions,
  tips,
  tipsIntro,
} from '~/data/content'

useHead({ title: 'LEADS Agri' })

const card = 'card group transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]'
const picture = 'transition duration-500 group-hover:scale-[1.06]'
const action = 'btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0 max-[1100px]:px-3.5 max-[1100px]:py-2.5 max-[1100px]:text-[15px]'
const section = 'animate-rise max-[560px]:px-[5%] max-[560px]:py-7'
</script>

<template>
  <div>
    <HeroCarousel />
    <SearchPanel />
    <div class="homebg">
      <section id="solutions-by-crop" class="homecrop max-[1100px]:grid-cols-1 max-[1100px]:h-auto" :class="section">
        <div>
          <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ solutions.title }}</h2>
          <p class="max-[1100px]:text-[15px]">{{ solutions.text }}</p>
          <NuxtLink :class="action" to="/products">View all products</NuxtLink>
        </div>
        <div class="tiles cropgrid max-[1100px]:grid-cols-3 max-[860px]:grid-cols-2">
          <NuxtLink v-for="crop in crops" :key="crop.to" :class="card" :to="crop.to">
            <img :class="picture" :src="crop.image" :alt="crop.title">
            <div class="inside max-[1100px]:text-[15px]">
              <b>{{ crop.title }}</b>
              <span class="chev">›</span>
            </div>
          </NuxtLink>
        </div>
      </section>

      <section id="hybrid-rice-seeds" class="reference-band animate-rise">
        <img :src="homeBands[0]" alt="Magandang Ani, Nagsisimula sa Tamang Binhi. Explore Hybrid Rice Seeds">
        <NuxtLink
          class="reference-hit top-[74.8%] left-[5.8%] h-[10%] w-[18%] transition-colors duration-200 hover:bg-white/15"
          to="/hybrid-rice-seeds"
          aria-label="Explore Hybrid Rice Seeds"
        />
      </section>

      <section id="kaagapay-tips" class="tipband max-[1100px]:h-auto max-[1100px]:min-h-0" :class="section" :style="{ backgroundImage: `url(${asset('tipbg')})` }">
        <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ tipsIntro.title }}</h2>
        <p class="max-[1100px]:max-w-none max-[1100px]:text-[15px]">{{ tipsIntro.text }}</p>
        <div class="tiles tipsgrid max-[1100px]:w-full max-[1100px]:grid-cols-3 max-[860px]:grid-cols-2">
          <NuxtLink v-for="tip in tips" :key="tip.to" :class="card" :to="tip.to">
            <img :class="picture" :src="tip.image" :alt="tip.title">
            <div class="inside">
              <b>{{ tip.title }}</b>
              <p class="max-[1100px]:text-[15px]">{{ tip.text }}</p>
              <span class="chev">›</span>
            </div>
          </NuxtLink>
        </div>
      </section>

      <section id="digisaka" class="reference-band animate-rise">
        <img :src="homeBands[1]" alt="More farming information at Digisaka. Download Digisaka">
        <a
          class="reference-hit top-[57.8%] left-[5.7%] h-[9%] w-[14.2%] transition-colors duration-200 hover:bg-white/15"
          href="https://digisaka.app"
          target="_blank"
          rel="noopener"
          aria-label="Download Digisaka"
        />
      </section>

      <section id="real-farmers" class="homecrop max-[1100px]:grid-cols-1 max-[1100px]:h-auto" :class="section">
        <div>
          <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ farmers.title }}</h2>
          <p class="max-[1100px]:text-[15px]">{{ farmers.text }}</p>
        </div>
        <div class="videorow max-[1100px]:grid-cols-3 max-[860px]:grid-flow-col max-[860px]:auto-cols-[46%] max-[860px]:grid-cols-none max-[860px]:snap-x max-[860px]:snap-mandatory max-[860px]:overflow-x-auto max-[860px]:pb-2">
          <a
            v-for="video in farmerVideos"
            :key="video.href"
            :class="[card, 'max-[860px]:snap-start']"
            :href="video.href"
            target="_blank"
            rel="noopener"
          >
            <div
              class="videothumb"
              :style="{ backgroundImage: `url(${asset('videos')})`, backgroundPosition: video.position }"
            >
              ▶
            </div>
            <div class="inside">{{ video.title }}</div>
          </a>
        </div>
      </section>

      <section class="dealerband max-[1100px]:h-auto max-[1100px]:min-h-0 max-[1100px]:grid-cols-1" :class="section" :style="{ backgroundImage: `url(${asset('dealerbg')})` }">
        <div>
          <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ dealerIntro.title }}</h2>
          <p class="max-[1100px]:text-[15px]">{{ dealerIntro.text }}</p>
          <NuxtLink :class="action" to="/where-to-buy">{{ dealerIntro.cta }}</NuxtLink>
        </div>
        <img class="max-[1100px]:h-auto" :src="asset('map')" alt="Philippines map">
        <div class="card inside p-5 transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]">
          <b>Select your province or municipality</b>
          <p>
            <NuxtLink :class="action" to="/where-to-buy">Choose your location</NuxtLink>
          </p>
        </div>
      </section>

      <section id="news" :class="section">
        <h2 class="max-[1100px]:text-[clamp(26px,4vw,40px)]">{{ newsIntro.title }}</h2>
        <p class="max-[1100px]:text-[15px]">{{ newsIntro.text }}</p>
        <div class="tiles newsgrid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
          <NuxtLink v-for="article in newsCards" :key="article.to" :class="card" :to="article.to">
            <img :class="[picture, 'max-[1100px]:h-auto']" :src="article.image" :alt="article.title">
            <div class="inside max-[1100px]:text-[15px]">
              <b>{{ article.title }}</b>
              <span class="chev">›</span>
            </div>
          </NuxtLink>
        </div>
        <NuxtLink :class="action" to="/news">View all news</NuxtLink>
      </section>
    </div>
  </div>
</template>
