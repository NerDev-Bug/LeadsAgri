<script setup lang="ts">
import { asset } from '~/data/content'

const email = ref('')
const note = ref('')

const linkColumns = [
  [
    { label: 'Home', to: '/' },
    { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
    { label: 'Hybrid Rice Seeds', to: '/hybrid-rice-seeds' },
    { label: 'Kaagapay Tips', to: '/kaagapay-tips' },
    { label: 'Where to buy', to: '/where-to-buy' },
  ],
  [
    { label: 'News', to: '/news' },
    { label: 'About LEADS', to: '/about-us' },
    { label: 'Career', to: '/careers' },
    { label: 'Contact Us', to: '/contact-us' },
  ],
]

const socials = [
  { label: 'Facebook', href: 'https://www.facebook.com/leadsagri/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@LEADSTV1' },
  { label: 'TikTok', href: 'https://www.tiktok.com/search?q=LEADS%20Agri' },
]

// The wave is drawn above the flat green and the green starts just below the
// wave's lowest crest, so the area above the wave stays white.
const footerBg = {
  backgroundImage: `url(${asset('footerbg')}), linear-gradient(#02512e, #02512e)`,
  backgroundRepeat: 'no-repeat, no-repeat',
  backgroundPosition: 'top left, bottom left',
  backgroundSize: '100% auto, 100% calc(100% - 15.2vw)',
}

function subscribe() {
  note.value = 'Preview only. This form does not send a subscription yet.'
  email.value = ''
}
</script>

<template>
  <footer id="foot">
    <div
      class="bg-white px-[5.5%] pt-[18%] pb-12 text-[13px] text-white select-text"
      :style="footerBg"
    >
      <div class="mx-auto flex w-full max-w-[1240px] flex-col gap-8 min-[860px]:flex-row min-[860px]:items-start min-[860px]:justify-between min-[860px]:gap-x-4">
        <div class="min-w-[168px] max-w-[320px] flex-1">
          <NuxtLink to="/" class="inline-block max-w-full">
            <img class="h-auto w-[230px] max-w-full" src="/leads/footer-logo.png" alt="LEADS Agri">
          </NuxtLink>
          <p class="mt-3 mb-0 text-[13px] leading-[1.35] text-white">
            We provide innovative agri solutions and practical support to help Filipino farmers achieve a more productive and sustainable future.
          </p>
        </div>

        <div class="shrink-0">
          <h2 class="m-0 text-[13px] leading-tight font-semibold text-white">Quick Links</h2>
          <div class="mt-2 grid grid-cols-2 gap-x-6">
            <div v-for="(column, index) in linkColumns" :key="index" class="flex flex-col gap-1">
              <NuxtLink
                v-for="link in column"
                :key="link.label"
                class="my-0 text-[13px] leading-tight whitespace-nowrap text-white transition-colors duration-200 hover:underline"
                :to="link.to"
              >
                {{ link.label }}
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="shrink-0">
          <h2 class="m-0 text-[13px] leading-tight font-semibold whitespace-nowrap text-white">Connect with Us</h2>
          <div class="mt-2.5 flex items-center gap-1.5">
            <a
              v-for="item in socials"
              :key="item.label"
              class="inline-flex transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="item.label"
            >
              <svg v-if="item.label === 'Facebook'" class="size-[26px]" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="18" fill="#1877F2" />
                <path fill="#fff" d="M20.2 28v-8.2h2.8l.4-3.1h-3.2v-2c0-.9.3-1.5 1.6-1.5H23.6V10.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.2h-2.9v3.1h2.9V28h3.6z" />
              </svg>
              <svg v-else-if="item.label === 'YouTube'" class="h-[26px] w-8" viewBox="0 0 40 28" aria-hidden="true">
                <rect width="40" height="28" rx="8" fill="#FF0033" />
                <path fill="#fff" d="M16 8.2v11.6l10-5.8-10-5.8z" />
              </svg>
              <svg v-else class="size-[26px]" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="18" fill="#111" />
                <path fill="#25F4EE" d="M20.2 11.2c.7 1.4 1.9 2.4 3.5 2.6v2.4a6 6 0 0 1-3.5-1.1v5.6a4.6 4.6 0 1 1-4.6-4.6c.3 0 .5 0 .8.1v2.6a2.1 2.1 0 1 0 1.4 2V11.2h2.4z" />
                <path fill="#FE2C55" d="M21 10.6c.7 1.4 1.9 2.4 3.5 2.6v2.4a6 6 0 0 1-3.5-1.1v5.6a4.6 4.6 0 1 1-4.6-4.6c.3 0 .5 0 .8.1v2.6a2.1 2.1 0 1 0 1.4 2V10.6H21z" />
                <path fill="#fff" d="M20.6 10.9c.7 1.4 1.9 2.4 3.5 2.6v2.4a6 6 0 0 1-3.5-1.1v5.6a4.6 4.6 0 1 1-4.6-4.6c.3 0 .5 0 .8.1v2.6a2.1 2.1 0 1 0 1.4 2V10.9h2.4z" />
              </svg>
            </a>
          </div>
        </div>

        <div class="w-[210px] max-w-full shrink">
          <h2 class="m-0 text-[13px] leading-tight font-semibold whitespace-nowrap text-white">Subscribe to Updates</h2>
          <form class="mt-2.5 flex h-[34px] w-full min-w-0 items-center rounded-full bg-white pr-[3px] pl-3.5" @submit.prevent="subscribe">
            <input
              v-model="email"
              class="min-w-0 flex-1 border-0 bg-transparent p-0 text-[12.5px] text-[#333] shadow-none outline-none placeholder:text-[#8a9390]"
              type="email"
              required
              aria-label="Email address"
              placeholder="Enter your email address"
            >
            <button class="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#149447] p-0 text-white shadow-none" type="submit" aria-label="Subscribe">
              <svg class="block size-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M7.25 4.5 12.75 10l-5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </form>
          <p v-if="note" class="mt-2 text-xs leading-snug text-[#d7f0e2]">{{ note }}</p>
        </div>
      </div>
    </div>
  </footer>
</template>
