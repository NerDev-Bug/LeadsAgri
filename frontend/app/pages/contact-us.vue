<script setup lang="ts">
import BlockContactForm from '~/components/blocks/BlockContactForm.vue'
import {
  contactDetails,
  contactForm,
  contactHero,
} from '~/data/contact-page'

useHead({ title: 'Contact Us | LEADS Agri' })

const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
</script>

<template>
  <div class="bg-white text-[#1c2b24]">
    <section :class="[wrap, 'relative m-0 mt-4 max-w-none overflow-hidden rounded-[18px] bg-[#d7ebf4] p-0']">
      <div class="relative aspect-[3.35/1] min-h-[250px] w-full max-[900px]:aspect-[16/10] max-[640px]:aspect-[4/5] max-[640px]:min-h-[420px]">
        <StoryMedia
          :image="contactHero.image"
          :video="contactHero.video"
          :alt="contactHero.alt"
          image-class="object-cover object-[center_62%] max-[640px]:object-[70%_center]"
        />
        <div class="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgb(255_255_255_/_94%)_0%,rgb(255_255_255_/_78%)_30%,rgb(255_255_255_/_22%)_54%,transparent_72%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_18%)_0%,rgb(255_255_255_/_55%)_48%,rgb(255_255_255_/_92%)_100%)]" />
        <div class="absolute top-[16%] left-[5.5%] z-[2] w-[min(48%,460px)] max-[900px]:top-auto max-[900px]:bottom-[58px] max-[900px]:w-[min(78%,420px)] max-[640px]:left-[7%] max-[640px]:w-[calc(100%-14%)]">
          <div class="mb-2.5 flex flex-row flex-nowrap items-center gap-1.5 whitespace-nowrap text-[14px] font-semibold text-[#2f7a45]" aria-label="Breadcrumb">
            <NuxtLink class="inline-flex items-center gap-1 bg-transparent p-0 text-[#2f7a45] no-underline hover:bg-transparent hover:text-[#0d5a34]" to="/">
              <svg class="size-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10.7 2.3a1 1 0 0 0-1.4 0l-7 6.4A1 1 0 0 0 3 10.4V17a1 1 0 0 0 1 1h4.2v-4.2h3.6V18H16a1 1 0 0 0 1-1v-6.6a1 1 0 0 0 .7-1.7l-7-6.4Z" />
              </svg>
              Home
            </NuxtLink>
            <span aria-hidden="true">›</span>
            <span>Contact Us</span>
          </div>
          <h1 class="m-0 mb-2 text-[clamp(36px,4.2vw,58px)] leading-[0.96] font-extrabold tracking-[-0.035em] text-[#0b4f2c] max-[640px]:text-[34px]">
            {{ contactHero.title }}
          </h1>
          <p class="m-0 max-w-[28ch] text-[clamp(15px,1.25vw,18px)] leading-[1.35] font-medium whitespace-pre-line text-[#2c3330]">
            {{ contactHero.text }}
          </p>
        </div>
        <svg class="pointer-events-none absolute inset-x-0 -bottom-px z-[2] h-[62px] w-full max-[640px]:h-[48px]" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 58C180 108 360 18 560 42C780 68 980 96 1180 52C1300 26 1380 30 1440 42V110H0Z" fill="#ffffff" />
          <path d="M0 38C200 92 420 14 680 40C940 66 1160 92 1440 36V62C1160 108 940 86 680 62C420 38 200 108 0 58Z" fill="#3faf45" />
        </svg>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pt-8 pb-14 max-[640px]:pt-6 max-[640px]:pb-10']">
      <div class="flex items-stretch gap-10 max-[900px]:flex-col max-[900px]:gap-8">
        <div class="flex w-[min(100%,360px)] shrink-0 flex-col gap-3.5 max-[900px]:w-full">
          <div
            v-for="item in contactDetails"
            :key="item.label"
            class="flex items-start gap-3.5 rounded-[16px] border border-[#e4eee6] bg-white p-4 shadow-[0_8px_22px_rgb(16_60_32_/_8%)]"
          >
            <span class="flex size-[52px] shrink-0 items-center justify-center rounded-[12px] bg-[#e7f3e2] text-[#1f8a45]" aria-hidden="true">
              <svg v-if="item.icon === 'phone'" class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M7.2 3.8h2.3l1.2 3.1-1.6 1.1a12.4 12.4 0 0 0 6.9 6.9l1.1-1.6 3.1 1.2v2.3c0 .9-.7 1.7-1.6 1.8A15.8 15.8 0 0 1 3.4 5.4c.1-.9.9-1.6 1.8-1.6Z" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="item.icon === 'mail'" class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2" />
                <path d="m4.2 7.2 7.8 6.1 7.8-6.1" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="item.icon === 'pin'" class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                <circle cx="12" cy="10" r="2.25" />
              </svg>
              <svg v-else class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="12" r="8.2" />
                <path d="M12 7.6V12l3 1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <div class="min-w-0 pt-0.5">
              <p class="m-0 text-[16px] leading-[1.2] font-extrabold text-[#1f8a45]">{{ item.label }}</p>
              <p
                v-for="line in item.lines"
                :key="line"
                class="m-0 text-[14px] leading-[1.4] text-[#3d4a43]"
              >
                {{ line }}
              </p>
            </div>
          </div>
        </div>

        <span class="w-[3px] shrink-0 self-stretch rounded-full bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />

        <div class="min-w-0 flex-1">
          <h2 class="m-0 mb-2 text-[clamp(26px,2.4vw,34px)] leading-[1.1] font-extrabold text-[#145c36]">
            {{ contactForm.title }}
          </h2>
          <p class="m-0 mb-5 max-w-[52ch] text-[15px] leading-[1.45] text-[#3d4a43]">
            {{ contactForm.text }}
          </p>
          <BlockContactForm class="inquiry" />
        </div>
      </div>
    </section>
  </div>
</template>
