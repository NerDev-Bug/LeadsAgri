<script setup lang="ts">
import { dealerList, studio } from '~/data/content'

const page = studio.pages.whereToBuy

useHead({ title: `${page.title} | LEADS Agri` })

const region = ref('')
const province = ref('')
const city = ref('')
const searched = ref(false)

const regions = computed(() => [...new Set(dealerList.map(item => item.region))].sort())
const provinces = computed(() => [...new Set(dealerList.filter(item => !region.value || item.region === region.value).map(item => item.province).filter(Boolean))].sort())
const cities = computed(() => [...new Set(dealerList.filter(item => (!region.value || item.region === region.value) && (!province.value || item.province === province.value)).map(item => item.city).filter(Boolean))].sort())

watch(region, () => {
  province.value = ''
  city.value = ''
})

watch(province, () => {
  city.value = ''
})

const matches = computed(() => dealerList.filter(item =>
  (!region.value || item.region === region.value)
  && (!province.value || item.province === province.value)
  && (!city.value || item.city === city.value),
))

function clearFilters() {
  region.value = ''
  province.value = ''
  city.value = ''
  searched.value = false
}
</script>

<template>
  <div>
    <PageHeading page-key="whereToBuy" :title="page.title" :summary="page.summary" />
    <section>
      <div class="toolbar max-[860px]:[&_select]:min-w-0 max-[860px]:[&_select]:flex-[1_1_160px]">
        <select v-model="region">
          <option value="">{{ page.fields.region }}</option>
          <option v-for="name in regions" :key="name">{{ name }}</option>
        </select>
        <select v-model="province">
          <option value="">{{ page.fields.province }}</option>
          <option v-for="name in provinces" :key="name">{{ name }}</option>
        </select>
        <select v-model="city">
          <option value="">{{ page.fields.city }}</option>
          <option v-for="name in cities" :key="name">{{ name }}</option>
        </select>
        <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="button" @click="searched = true">{{ page.fields.find }}</button>
        <button class="chip rounded-full transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#07552e] hover:text-white hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="button" @click="clearFilters">{{ page.fields.clear }}</button>
      </div>
      <div v-if="!searched" class="notice">{{ page.fields.notice }}</div>
      <div v-else-if="matches.length" class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <div v-for="dealer in matches.slice(0, 100)" :key="dealer.name + dealer.address" class="card inside p-[15px] transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]">
          <h3>{{ dealer.name }}</h3>
          <p>{{ dealer.address }}</p>
          <p class="muted">{{ dealer.city }}, {{ dealer.province }}</p>
        </div>
      </div>
      <p v-else>{{ page.fields.empty }}</p>
      <p v-if="searched && matches.length > 100" class="muted">{{ page.fields.showing }} {{ matches.length }} {{ page.fields.results }}</p>
    </section>
  </div>
</template>
