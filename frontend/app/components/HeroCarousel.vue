<script setup lang="ts">
import { banners, slides } from '~/data/content'

const active = ref(0)
const selectedSlide = useState<number | null>('studio:slide', () => null)
watch(selectedSlide, index => {
  if (index !== null) go(index)
})
let timer: ReturnType<typeof setInterval> | undefined

function go(index: number) {
  if (selectedSlide.value !== null) index = selectedSlide.value
  const total = slides.length || 1
  active.value = (index + total) % total
}

function start() {
  stop()
  timer = setInterval(() => go(active.value + 1), 6500)
}

function stop() {
  if (timer) clearInterval(timer)
}

onMounted(start)
onUnmounted(stop)
</script>

<template>
  <div
    id="hero"
    class="hero relative overflow-hidden bg-[#f4f9ee] max-[860px]:aspect-video max-[560px]:aspect-[4/3] max-[560px]:bg-[#dcead4]"
    @mouseenter="stop"
    @mouseleave="start"
  >
    <div
      v-for="(item, index) in slides"
      :key="item.label"
      :data-slide="index"
      class="hero-slide absolute inset-0 bg-contain bg-center bg-no-repeat [transition:opacity_0.8s_ease,transform_7s_linear] max-[860px]:bg-cover max-[860px]:bg-[center_35%]"
      :class="index === active ? 'z-[1] scale-100 opacity-100 pointer-events-auto' : 'scale-105 opacity-0 pointer-events-none'"
      :style="{ backgroundImage: `url(${item.image || banners[index] || banners[0]})` }"
      :aria-hidden="index !== active"
      :inert="index !== active"
    >
      <div class="copy">
        <a
          v-if="item.external"
          class="bannerhit"
          :href="item.to"
          target="_blank"
          rel="noopener"
          :aria-label="item.label"
          :tabindex="index === active ? 0 : -1"
        />
        <NuxtLink
          v-else
          class="bannerhit"
          :to="item.to"
          :aria-label="item.label"
          :tabindex="index === active ? 0 : -1"
        />
        <div class="pointer-events-none absolute left-[9%] top-1/2 z-[2] w-[min(36%,560px)] -translate-y-1/2 p-4 before:pointer-events-none before:absolute before:inset-[-1.25rem] before:-z-10 before:rounded-[2rem] before:bg-gradient-to-r before:from-white/90 before:via-white/60 before:to-transparent before:blur-2xl before:content-[''] max-[860px]:left-[8%] max-[860px]:w-[43%] max-[560px]:w-[54%] max-[560px]:p-2.5">
          <h1 class="mb-[0.45em] text-[#111] text-[clamp(20px,3vw,48px)] font-extrabold leading-[1.04] tracking-[-0.035em] max-[560px]:text-[clamp(18px,5vw,27px)]">
            {{ item.title }}
          </h1>
          <p class="mb-[1em] max-w-[20em] text-[#17271e] text-[clamp(12px,1.35vw,21px)] leading-[1.3] max-[560px]:text-[clamp(11px,3vw,14px)]">
            {{ item.description }}
          </p>
          <a
            v-if="item.external"
            class="btn pointer-events-auto inline-flex items-center justify-center gap-2 rounded-tl-[18px] rounded-tr-none rounded-bl-none rounded-br-[18px] bg-[#10845a] px-5 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0b704a] max-[560px]:gap-1.5 max-[560px]:px-3.5 max-[560px]:py-2 max-[560px]:text-[12px]"
            :href="item.to"
            target="_blank"
            rel="noopener"
            :tabindex="index === active ? 0 : -1"
          >
            {{ item.cta }} <span aria-hidden="true">›</span>
          </a>
          <NuxtLink
            v-else
            class="btn pointer-events-auto inline-flex items-center justify-center gap-2 rounded-tl-[18px] rounded-tr-none rounded-bl-none rounded-br-[18px] bg-[#10845a] px-5 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0b704a] max-[560px]:gap-1.5 max-[560px]:px-3.5 max-[560px]:py-2 max-[560px]:text-[12px]"
            :to="item.to"
            :tabindex="index === active ? 0 : -1"
          >
            {{ item.cta }} <span aria-hidden="true">›</span>
          </NuxtLink>
        </div>
      </div>
    </div>
    <button
      class="arrow prev top-1/2 z-[3] flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-0 text-2xl transition-colors duration-200 hover:bg-white max-[560px]:size-9 max-[560px]:text-xl"
      type="button"
      aria-label="Previous banner"
      @click="go(active - 1)"
    >
      ‹
    </button>
    <button
      class="arrow next top-1/2 z-[3] flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-0 text-2xl transition-colors duration-200 hover:bg-white max-[560px]:size-9 max-[560px]:text-xl"
      type="button"
      aria-label="Next banner"
      @click="go(active + 1)"
    >
      ›
    </button>
    <StudioShapes page-key="home" block-id="home-hero" />
  </div>
</template>
