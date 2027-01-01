<script setup lang="ts">
import { dealerList } from '~/data/content'
import { branchPin, dealerArea, dealerMapLink, type MappedDealer } from '~/data/dealer-locations'
import {
  whereToBuyFilters,
  whereToBuyHelp,
  whereToBuyHero,
  whereToBuyResults,
} from '~/data/where-to-buy-page'

useHead({ title: 'Where to Buy' })

const wrap = 'mx-auto w-[min(1120px,calc(100%-3rem))] max-[640px]:w-[min(1120px,calc(100%-1.75rem))]'
const fieldButton = 'flex h-[42px] w-full items-center justify-between rounded-[8px] border border-[#d5ddd6] bg-white px-3 text-left text-[13px] font-normal text-[#2c3330] hover:bg-white'

const region = ref('')
const province = ref('')
const city = ref('')
const barangay = ref('')
const dealerType = ref<(typeof whereToBuyFilters.types)[number] | ''>('')
const view = ref<'list' | 'map'>('list')
const page = ref(1)
const selectedDealer = ref('')
const openMenu = ref<'region' | 'province' | 'city' | ''>('')
const filterBox = ref<HTMLElement | null>(null)
const pageSize = 3

const directory = computed(() => dealerList.map((item, index) => {
  const pin = branchPin(item)
  const area = pin ? undefined : dealerArea(item)
  return {
    ...item,
    id: item.id || 'row-' + index,
    point: pin ?? area?.point,
    barangay: area?.barangay,
  }
}))

const regions = computed(() => [...new Set(directory.value.map(item => item.region).filter(Boolean))].sort())
const provinces = computed(() => [...new Set(directory.value.filter(item => !region.value || item.region === region.value).map(item => item.province).filter(Boolean))].sort())
const cities = computed(() => [...new Set(directory.value.filter(item => (!region.value || item.region === region.value) && (!province.value || item.province === province.value)).map(item => item.city).filter(Boolean))].sort())

const matches = computed(() => directory.value.filter((item) => {
  const barangayTerm = barangay.value.trim().toLowerCase()
  return (!region.value || item.region === region.value)
    && (!province.value || item.province === province.value)
    && (!city.value || item.city === city.value)
    && (!barangayTerm || item.address?.toLowerCase().includes(barangayTerm))
    && (!dealerType.value || item.type === dealerType.value)
}))

const pageCount = computed(() => Math.max(1, Math.ceil(matches.value.length / pageSize)))
const pagedDealers = computed(() => matches.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const visibleDealers = computed(() => view.value === 'map' ? matches.value : pagedDealers.value)
const mappedDealers = computed(() => visibleDealers.value.filter((dealer): dealer is MappedDealer => !!dealer.point))
const unmappedCount = computed(() => visibleDealers.value.length - mappedDealers.value.length)
const paginationItems = computed(() => {
  const total = pageCount.value
  const current = page.value
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) items.push('ellipsis')
  for (let number = start; number <= end; number += 1) items.push(number)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)
  return items
})
const locationLabel = computed(() => {
  if (city.value && province.value && region.value) {
    return `Showing dealers in ${city.value}, ${province.value} (${regionLabel(region.value)})`
  }
  if (province.value && region.value) return `Showing dealers in ${province.value} (${regionLabel(region.value)})`
  if (region.value) return `Showing dealers in ${regionLabel(region.value)}`
  return 'Showing dealers across the Philippines'
})

function regionLabel(value: string) {
  if (value.includes('CALABARZON')) return 'CALABARZON'
  if (value.includes('MIMAROPA')) return 'MIMAROPA'
  if (value.includes('CAR')) return 'CAR'
  if (value.includes('BARMM')) return 'BARMM'
  if (value.includes('NIR')) return 'NIR'
  const named = value.split(' - ')[1]
  return named || value
}

function toggleMenu(menu: 'region' | 'province' | 'city') {
  openMenu.value = openMenu.value === menu ? '' : menu
}

function chooseRegion(value: string) {
  region.value = value
  province.value = ''
  city.value = ''
  openMenu.value = ''
  page.value = 1
}

function chooseProvince(value: string) {
  province.value = value
  city.value = ''
  openMenu.value = ''
  page.value = 1
}

function chooseCity(value: string) {
  city.value = value
  openMenu.value = ''
  page.value = 1
}

function chooseType(value: (typeof whereToBuyFilters.types)[number] | '') {
  dealerType.value = value
  page.value = 1
}

function findDealers() {
  page.value = 1
  selectedDealer.value = ''
  openMenu.value = ''
}

function clearFilters() {
  region.value = ''
  province.value = ''
  city.value = ''
  barangay.value = ''
  dealerType.value = ''
  page.value = 1
  selectedDealer.value = ''
  openMenu.value = ''
}

function goToPage(next: number) {
  page.value = Math.min(pageCount.value, Math.max(1, next))
}

async function viewLocation(id: string) {
  selectedDealer.value = id
  view.value = 'map'
  await nextTick()
  document.getElementById('dealer-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function closeMenus(event: MouseEvent) {
  if (!filterBox.value?.contains(event.target as Node)) openMenu.value = ''
}

watch([region, province, city, barangay, dealerType], () => {
  page.value = 1
  selectedDealer.value = ''
})

onMounted(() => {
  document.addEventListener('click', closeMenus)
})

onUnmounted(() => {
  document.removeEventListener('click', closeMenus)
})
</script>

<template>
  <div class="bg-white text-[#1c2b24]">
    <div :class="[wrap, 'pt-3 pb-2']">
      <div class="flex flex-row flex-nowrap items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#2f7a45]" aria-label="Breadcrumb">
        <NuxtLink class="inline-flex items-center gap-1 bg-transparent p-0 text-[#2f7a45] no-underline hover:bg-transparent hover:text-[#0d5a34]" to="/">
          <svg class="size-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10.7 2.3a1 1 0 0 0-1.4 0l-7 6.4A1 1 0 0 0 3 10.4V17a1 1 0 0 0 1 1h4.2v-4.2h3.6V18H16a1 1 0 0 0 1-1v-6.6a1 1 0 0 0 .7-1.7l-7-6.4Z" />
          </svg>
          Home
        </NuxtLink>
        <span aria-hidden="true">›</span>
        <span>Where to Buy</span>
      </div>
    </div>

    <section :class="[wrap, 'relative m-0 max-w-none overflow-hidden rounded-[18px] bg-[#d7ebf4] p-0']">
      <div class="relative aspect-[3.15/1] min-h-[280px] w-full max-[900px]:aspect-[16/11] max-[640px]:aspect-[4/5] max-[640px]:min-h-[520px]">
        <StoryMedia
          :image="whereToBuyHero.image"
          :video="whereToBuyHero.video"
          :alt="whereToBuyHero.alt"
          image-class="object-cover object-[center_58%] max-[640px]:object-[70%_center]"
        />
        <div class="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgb(255_255_255_/_92%)_0%,rgb(255_255_255_/_72%)_28%,rgb(255_255_255_/_18%)_52%,transparent_70%)] max-[640px]:bg-[linear-gradient(180deg,rgb(255_255_255_/_16%)_0%,rgb(255_255_255_/_58%)_42%,rgb(255_255_255_/_94%)_100%)]" />

        <div class="absolute top-[20%] left-[5%] z-[2] w-[min(38%,420px)] max-[900px]:top-[8%] max-[900px]:w-[min(48%,300px)] max-[640px]:top-[7%] max-[640px]:bottom-auto max-[640px]:left-[7%] max-[640px]:w-[calc(100%-14%)]">
          <h1 class="m-0 mb-2 text-[clamp(34px,4vw,54px)] leading-[0.96] font-extrabold tracking-[-0.035em] whitespace-nowrap text-[#0b4f2c] max-[640px]:text-[34px] max-[640px]:whitespace-normal">
            {{ whereToBuyHero.title }}
          </h1>
          <p class="m-0 text-[clamp(16px,1.35vw,22px)] leading-[1.25] font-semibold whitespace-pre-line text-[#1d3328]">
            {{ whereToBuyHero.text }}
          </p>
        </div>

        <div class="absolute top-[8%] left-[40%] z-[2] h-[78%] w-[28%] max-[900px]:top-[18%] max-[900px]:left-[48%] max-[900px]:h-[42%] max-[900px]:w-[28%] max-[640px]:top-[30%] max-[640px]:left-1/2 max-[640px]:h-[26%] max-[640px]:w-[42%] max-[640px]:-translate-x-1/2">
          <img
            v-if="whereToBuyHero.mapImage"
            class="h-full w-full object-contain"
            :src="whereToBuyHero.mapImage"
            :alt="whereToBuyHero.mapAlt"
          >
          <div
            v-else
            class="flex h-full w-full items-center justify-center rounded-[12px] bg-[#eef5ea] px-3 text-center text-[14px] font-semibold text-[#3d6a4c]"
          >
            No video/Photo for now
          </div>
        </div>

        <div class="absolute top-[18%] right-[4.5%] z-[2] w-[min(28%,250px)] rounded-[14px] bg-white px-4 py-4 shadow-[0_10px_24px_rgb(16_60_32_/_12%)] max-[900px]:top-auto max-[900px]:right-[4%] max-[900px]:bottom-[58px] max-[900px]:w-[min(42%,240px)] max-[640px]:right-[7%] max-[640px]:bottom-[58px] max-[640px]:w-[calc(100%-14%)]">
          <div class="mb-2 flex items-start gap-2.5">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e7f3e2] text-[#1f8a45]" aria-hidden="true">
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M4 10.2 6.2 5h11.6L20 10.2" stroke-linejoin="round" />
                <path d="M5 10.2h14V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9.8Z" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </span>
            <p class="m-0 text-[14px] leading-[1.2] font-extrabold whitespace-pre-line text-[#145c36]">
              {{ whereToBuyHero.cardTitle }}
            </p>
          </div>
          <p class="m-0 text-[12px] leading-[1.35] whitespace-pre-line text-[#3d4a43]">
            {{ whereToBuyHero.cardText }}
          </p>
        </div>

        <svg class="pointer-events-none absolute inset-x-0 -bottom-px z-[3] h-[62px] w-full max-[640px]:h-[48px]" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 58C180 108 360 18 560 42C780 68 980 96 1180 52C1300 26 1380 30 1440 42V110H0Z" fill="#ffffff" />
          <path d="M0 38C200 92 420 14 680 40C940 66 1160 92 1440 36V62C1160 108 940 86 680 62C420 38 200 108 0 58Z" fill="#3faf45" />
        </svg>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pt-6 pb-5']">
      <div class="flex items-start gap-5 max-[900px]:flex-col">
        <aside ref="filterBox" class="w-[min(100%,270px)] shrink-0 rounded-[16px] border border-[#e4eee6] bg-[#f7fbf6] p-4 shadow-[0_8px_22px_rgb(16_60_32_/_6%)] max-[900px]:w-full">
          <div class="mb-4 flex items-center gap-2">
            <span class="flex size-8 items-center justify-center text-[#1f8a45]" aria-hidden="true">
              <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                <circle cx="12" cy="10" r="2.25" />
              </svg>
            </span>
            <h2 class="m-0 text-[22px] leading-none font-extrabold text-[#145c36]">
              {{ whereToBuyFilters.title }}
            </h2>
          </div>

          <div class="flex flex-col gap-3">
            <div class="relative">
              <p class="m-0 mb-1 text-[12px] font-bold text-[#2c3330]">{{ whereToBuyFilters.region }} <span class="text-[#c24141]">*</span></p>
              <button :class="[fieldButton, openMenu === 'region' ? 'border-[#1f8a45]' : '']" type="button" @click.stop="toggleMenu('region')">
                <span>{{ region ? regionLabel(region) : 'Select region' }}</span>
                <svg class="size-4 text-[#6b776f]" :class="openMenu === 'region' ? 'rotate-180' : ''" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="m5 7.5 5 5 5-5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <ul v-if="openMenu === 'region'" class="absolute top-[calc(100%+4px)] right-0 left-0 z-20 m-0 max-h-[220px] list-none overflow-auto rounded-[10px] border border-[#d5ddd6] bg-white p-1.5 shadow-[0_12px_28px_rgb(16_60_32_/_12%)]">
                <li v-for="item in regions" :key="item">
                  <button class="flex w-full rounded-[8px] bg-transparent px-3 py-2 text-left text-[13px] font-medium text-[#2c3330] hover:bg-[#eef6ee] hover:text-[#145c36]" type="button" @click="chooseRegion(item)">
                    {{ regionLabel(item) }}
                  </button>
                </li>
              </ul>
            </div>

            <div class="relative">
              <p class="m-0 mb-1 text-[12px] font-bold text-[#2c3330]">{{ whereToBuyFilters.province }} <span class="text-[#c24141]">*</span></p>
              <button :class="[fieldButton, openMenu === 'province' ? 'border-[#1f8a45]' : '']" type="button" @click.stop="toggleMenu('province')">
                <span>{{ province || 'Select province' }}</span>
                <svg class="size-4 text-[#6b776f]" :class="openMenu === 'province' ? 'rotate-180' : ''" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="m5 7.5 5 5 5-5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <ul v-if="openMenu === 'province'" class="absolute top-[calc(100%+4px)] right-0 left-0 z-20 m-0 max-h-[220px] list-none overflow-auto rounded-[10px] border border-[#d5ddd6] bg-white p-1.5 shadow-[0_12px_28px_rgb(16_60_32_/_12%)]">
                <li v-for="item in provinces" :key="item">
                  <button class="flex w-full rounded-[8px] bg-transparent px-3 py-2 text-left text-[13px] font-medium text-[#2c3330] hover:bg-[#eef6ee] hover:text-[#145c36]" type="button" @click="chooseProvince(item)">
                    {{ item }}
                  </button>
                </li>
              </ul>
            </div>

            <div class="relative">
              <p class="m-0 mb-1 text-[12px] font-bold text-[#2c3330]">{{ whereToBuyFilters.city }} <span class="text-[#c24141]">*</span></p>
              <button :class="[fieldButton, openMenu === 'city' ? 'border-[#1f8a45]' : '']" type="button" @click.stop="toggleMenu('city')">
                <span>{{ city || 'Select city / municipality' }}</span>
                <svg class="size-4 text-[#6b776f]" :class="openMenu === 'city' ? 'rotate-180' : ''" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="m5 7.5 5 5 5-5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <ul v-if="openMenu === 'city'" class="absolute top-[calc(100%+4px)] right-0 left-0 z-20 m-0 max-h-[220px] list-none overflow-auto rounded-[10px] border border-[#d5ddd6] bg-white p-1.5 shadow-[0_12px_28px_rgb(16_60_32_/_12%)]">
                <li v-for="item in cities" :key="item">
                  <button class="flex w-full rounded-[8px] bg-transparent px-3 py-2 text-left text-[13px] font-medium text-[#2c3330] hover:bg-[#eef6ee] hover:text-[#145c36]" type="button" @click="chooseCity(item)">
                    {{ item }}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p class="m-0 mb-1 text-[12px] font-bold text-[#2c3330]">{{ whereToBuyFilters.barangay }}</p>
              <input
                v-model="barangay"
                class="h-[42px] w-full rounded-[8px] border border-[#d5ddd6] bg-white px-3 text-[13px] text-[#2c3330] outline-none placeholder:text-[#8a948e] focus:border-[#1f8a45]"
                type="text"
                :placeholder="whereToBuyFilters.barangayPlaceholder"
              >
            </div>

            <div>
              <p class="m-0 mb-2 text-[12px] font-bold text-[#2c3330]">{{ whereToBuyFilters.dealerType }}</p>
              <label class="mb-1.5 flex items-center gap-2 text-[13px] text-[#2c3330]">
                <input class="size-4 rounded-[3px] border border-[#b7c7ba] p-0 accent-[#128046]" type="checkbox" :checked="!dealerType" @change="chooseType('')">
                {{ whereToBuyFilters.allDealers }}
              </label>
              <label v-for="item in whereToBuyFilters.types" :key="item" class="mb-1.5 flex items-center gap-2 text-[13px] text-[#2c3330]">
                <input class="size-4 rounded-[3px] border border-[#b7c7ba] p-0 accent-[#128046]" type="checkbox" :checked="dealerType === item" @change="chooseType(dealerType === item ? '' : item)">
                {{ item }}
              </label>
            </div>

            <button
              class="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#128046] px-4 py-2 text-[14px] font-bold text-white hover:bg-[#0d6a39]"
              type="button"
              @click="findDealers"
            >
              <svg class="block size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.25" />
                <path d="m12.5 12.5 4 4" stroke-linecap="round" />
              </svg>
              {{ whereToBuyFilters.find }}
            </button>
            <button
              class="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#128046] bg-white px-4 py-2 text-[14px] font-bold text-[#128046] hover:bg-[#eef6ee]"
              type="button"
              @click="clearFilters"
            >
              <svg class="block size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="M4.5 10a5.5 5.5 0 0 1 9.4-3.9L16 8" stroke-linecap="round" />
                <path d="M15.5 10a5.5 5.5 0 0 1-9.4 3.9L4 12" stroke-linecap="round" />
                <path d="M16 4.8V8h-3.2M4 15.2V12h3.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              {{ whereToBuyFilters.clear }}
            </button>
          </div>
        </aside>

        <div class="min-w-0 flex-1">
          <div class="mb-3 flex items-start justify-between gap-3 max-[640px]:flex-col">
            <div>
              <h2 class="m-0 text-[26px] leading-none font-extrabold text-[#145c36] max-[640px]:text-[22px]">
                {{ whereToBuyResults.title }}
              </h2>
              <p class="m-0 mt-1.5 text-[13px] text-[#4a554f]">{{ locationLabel }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-bold"
                :class="view === 'list' ? 'bg-[#128046] text-white hover:bg-[#0d6a39]' : 'border border-[#128046] bg-white text-[#128046] hover:bg-[#eef6ee]'"
                type="button"
                @click="view = 'list'; selectedDealer = ''"
              >
                <svg class="block size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="M4 5.5h12M4 10h12M4 14.5h12" stroke-linecap="round" />
                </svg>
                {{ whereToBuyResults.listView }}
              </button>
              <button
                class="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-bold"
                :class="view === 'map' ? 'bg-[#128046] text-white hover:bg-[#0d6a39]' : 'border border-[#128046] bg-white text-[#128046] hover:bg-[#eef6ee]'"
                type="button"
                @click="view = 'map'; selectedDealer = ''"
              >
                <svg class="block size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="M3.5 5.5 8 3.8l4 1.7 4.5-1.7v10.7L12 16.2 8 14.5 3.5 16.2V5.5Z" stroke-linejoin="round" />
                  <path d="M8 3.8v10.7M12 5.5v10.7" />
                </svg>
                {{ whereToBuyResults.mapView }}
              </button>
            </div>
          </div>

          <p v-if="mappedDealers.length" class="mb-2 text-xs text-[#42584c]">
            Select a dealer icon to explore nearby branches. “Area only” marks the barangay, city or municipality.
          </p>
          <p v-if="unmappedCount" class="mb-2 text-xs text-[#42584c]">
            {{ unmappedCount }} {{ unmappedCount === 1 ? 'entry has' : 'entries have' }} no map location yet.
            <button v-if="view === 'map'" type="button" class="bg-transparent p-0 text-xs text-[#107544] underline hover:bg-transparent" @click="view = 'list'; selectedDealer = ''">View the list</button>
          </p>
          <div
            v-if="mappedDealers.length"
            id="dealer-map"
            class="relative mb-4 overflow-hidden rounded-[14px] border border-[#e4eee6] bg-[#eef3ea]"
            :class="view === 'map' ? 'h-[420px] max-[640px]:h-[320px]' : 'h-[248px] max-[640px]:h-[200px]'"
          >
            <ClientOnly>
              <DealerMap :dealers="mappedDealers" :selected="selectedDealer" :expanded="view === 'map'" />
              <template #fallback>
                <div class="flex h-full items-center justify-center text-[13px] font-semibold text-[#3d6a4c]">
                  Loading map…
                </div>
              </template>
            </ClientOnly>
          </div>
          <p v-else-if="view === 'map' && !matches.length" role="status">{{ whereToBuyResults.empty }}</p>
          <p v-if="mappedDealers.length" class="-mt-2 mb-3 hidden text-xs text-[#42584c] [@media(pointer:fine)]:block">
            {{ view === 'map' ? 'Scroll over the map to zoom.' : 'Click the map, then scroll to zoom.' }} Press Esc to scroll the page.
          </p>

          <div v-if="view === 'list'">
            <p class="m-0 mb-3 text-[16px] font-extrabold text-[#145c36]">
              {{ matches.length }} {{ matches.length === 1 ? 'Dealer Found' : 'Dealers Found' }}
            </p>

            <div v-if="pagedDealers.length" class="flex flex-col gap-3">
              <article
                v-for="dealer in pagedDealers"
                :key="dealer.id"
                class="flex items-center gap-3 rounded-[14px] border border-[#e4eee6] bg-white px-4 py-3 shadow-[0_6px_16px_rgb(16_60_32_/_6%)] max-[640px]:flex-col max-[640px]:items-stretch"
              >
                <span class="flex size-[52px] shrink-0 items-center justify-center rounded-[12px] bg-[#e7f3e2] text-[#1f8a45]" aria-hidden="true">
                  <svg class="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                    <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.5Z" stroke-linejoin="round" />
                    <path d="M9 21v-6h6v6" />
                    <path d="M8 10.5h8" />
                  </svg>
                </span>
                <div class="min-w-0 flex-1">
                  <h3 class="m-0 text-[16px] leading-[1.2] font-extrabold text-[#1c2b24]">{{ dealer.name }}</h3>
                  <p class="m-0 mt-1 flex items-start gap-1.5 text-[13px] leading-[1.35] text-[#4a554f]">
                    <svg class="mt-0.5 size-3.5 shrink-0 text-[#1f8a45]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M10 2.4A5.1 5.1 0 0 0 4.9 7.5c0 3.7 5.1 10.1 5.1 10.1s5.1-6.4 5.1-10.1A5.1 5.1 0 0 0 10 2.4Zm0 7a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Z" />
                    </svg>
                    {{ dealer.address || [dealer.city, dealer.province].filter(Boolean).join(', ') || 'Address unavailable' }}
                  </p>
                  <p v-if="dealer.phone" class="m-0 mt-0.5 flex items-center gap-1.5 text-[13px] text-[#4a554f]">
                    <svg class="size-3.5 shrink-0 text-[#1f8a45]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                      <path d="M6.2 3.4h1.8l1 2.5-1.3.9a9.4 9.4 0 0 0 5.5 5.5l.9-1.3 2.5 1v1.8c0 .7-.6 1.3-1.3 1.4A12.4 12.4 0 0 1 3.4 4.7c.1-.7.7-1.3 1.4-1.3Z" stroke-linejoin="round" />
                    </svg>
                    {{ dealer.phone }}
                  </p>
                </div>
                <div class="flex shrink-0 flex-col items-end gap-2 max-[640px]:items-start">
                  <span v-if="dealer.type" class="inline-flex items-center gap-1 rounded-full bg-[#e7f3e2] px-2.5 py-1 text-[11px] font-bold text-[#1f8a45]">
                    <svg class="size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="m4.5 10.2 3.2 3.2 7.8-7.6" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    {{ dealer.type }}
                  </span>
                  <button
                    v-if="dealer.point"
                    class="inline-flex items-center gap-1 bg-transparent p-0 text-[13px] font-bold text-[#128046] hover:bg-transparent hover:text-[#0d6a39]"
                    type="button"
                    @click="viewLocation(dealer.id)"
                  >
                    {{ branchPin(dealer) ? whereToBuyResults.viewLocation : 'View Area' }}
                    <svg class="block size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                      <path d="M7.5 4.5 13 10l-5.5 5.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                  <a :href="dealerMapLink(dealer, branchPin(dealer))" target="_blank" rel="noopener noreferrer" class="text-xs text-[#145c36] underline">
                    {{ branchPin(dealer) ? 'Open in Google Maps' : 'Search Google Maps' }}
                  </a>
                </div>
              </article>
            </div>
            <p v-else class="m-0 rounded-[12px] bg-[#f7fbf6] px-4 py-5 text-[14px] text-[#4a554f]">
              {{ whereToBuyResults.empty }}
            </p>

            <div
              v-if="matches.length"
              class="mt-4 flex max-w-full flex-row flex-nowrap items-center justify-center gap-2"
              role="navigation"
              aria-label="Dealer pages"
            >
              <button
                class="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#d5ddd6] bg-white p-0 text-[#2c3330] hover:bg-[#eef6ee] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                aria-label="Previous page"
                :disabled="page <= 1"
                @click="goToPage(page - 1)"
              >
                ‹
              </button>
              <div class="flex max-w-full flex-nowrap items-center justify-center gap-2 max-[640px]:hidden">
                <template v-for="(item, index) in paginationItems" :key="`${item}-${index}`">
                  <span
                    v-if="item === 'ellipsis'"
                    class="flex size-8 items-center justify-center text-[13px] font-bold text-[#6b776f]"
                    aria-hidden="true"
                  >
                    …
                  </span>
                  <button
                    v-else
                    class="flex size-8 shrink-0 items-center justify-center rounded-[8px] p-0 text-[13px] font-bold"
                    :class="page === item ? 'bg-[#128046] text-white hover:bg-[#0d6a39]' : 'border border-[#d5ddd6] bg-white text-[#2c3330] hover:bg-[#eef6ee]'"
                    type="button"
                    :aria-current="page === item ? 'page' : undefined"
                    :aria-label="`Page ${item}`"
                    @click="goToPage(item)"
                  >
                    {{ item }}
                  </button>
                </template>
              </div>
              <p class="m-0 hidden min-w-[92px] text-center text-[13px] font-bold text-[#2c3330] max-[640px]:block">
                {{ page }} / {{ pageCount }}
              </p>
              <button
                class="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#d5ddd6] bg-white p-0 text-[#2c3330] hover:bg-[#eef6ee] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                aria-label="Next page"
                :disabled="page >= pageCount"
                @click="goToPage(page + 1)"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section :class="[wrap, 'm-0 max-w-none p-0 pb-8']">
      <div class="flex items-center gap-5 rounded-[16px] bg-[#eef6ee] px-5 py-4 max-[900px]:flex-col max-[900px]:items-stretch">
        <div class="flex min-w-0 items-center gap-3">
          <span class="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-white text-[#1f8a45]" aria-hidden="true">
            <svg class="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4.5 12.5v-1a7.5 7.5 0 0 1 15 0v1" />
              <path d="M4.5 12.5h2.2a1.3 1.3 0 0 1 1.3 1.3v3.4a1.3 1.3 0 0 1-1.3 1.3H5.8A1.3 1.3 0 0 1 4.5 17.2v-4.7ZM19.5 12.5h-2.2a1.3 1.3 0 0 0-1.3 1.3v3.4a1.3 1.3 0 0 0 1.3 1.3h.9a1.3 1.3 0 0 0 1.3-1.3v-4.7Z" />
              <path d="M12 19.2c0 1.3 1.2 2.3 2.8 2.3" stroke-linecap="round" />
            </svg>
          </span>
          <h2 class="m-0 text-[20px] leading-[1.15] font-extrabold text-[#145c36] max-[640px]:text-[18px]">
            {{ whereToBuyHelp.title }}
          </h2>
        </div>
        <span class="h-[42px] w-[3px] shrink-0 rounded-full bg-[#c5d7c8] max-[900px]:hidden" aria-hidden="true" />
        <p class="m-0 min-w-0 flex-1 text-[14px] leading-[1.4] whitespace-pre-line text-[#3d4a43]">
          {{ whereToBuyHelp.text }}
        </p>
        <NuxtLink
          class="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#128046] px-4 py-2 text-[14px] font-bold text-white no-underline hover:bg-[#0d6a39] hover:text-white max-[900px]:w-full"
          :to="whereToBuyHelp.to"
        >
          <svg class="block size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2" />
            <path d="m4.2 7.2 7.8 6.1 7.8-6.1" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ whereToBuyHelp.cta }}
          <svg class="block size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M7.5 4.5 13 10l-5.5 5.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
