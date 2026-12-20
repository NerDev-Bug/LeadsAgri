<script setup lang="ts">
import type { Component } from 'vue'
import type { StudioPageBlock } from '~/data/content'
import BlockPageHeading from '~/components/blocks/BlockPageHeading.vue'
import BlockRichText from '~/components/blocks/BlockRichText.vue'
import BlockAction from '~/components/blocks/BlockAction.vue'
import BlockCarousel from '~/components/blocks/BlockCarousel.vue'
import BlockAutoLayout from '~/components/blocks/BlockAutoLayout.vue'
import BlockCtaBand from '~/components/blocks/BlockCtaBand.vue'
import BlockImageBanner from '~/components/blocks/BlockImageBanner.vue'
import BlockProductsCatalog from '~/components/blocks/BlockProductsCatalog.vue'
import BlockProductDetail from '~/components/blocks/BlockProductDetail.vue'
import BlockHybridCatalog from '~/components/blocks/BlockHybridCatalog.vue'
import BlockCropJourney from '~/components/blocks/BlockCropJourney.vue'
import BlockBossPage from '~/components/blocks/BlockBossPage.vue'
import BlockTipsCatalog from '~/components/blocks/BlockTipsCatalog.vue'
import BlockTipDetail from '~/components/blocks/BlockTipDetail.vue'
import BlockNewsCatalog from '~/components/blocks/BlockNewsCatalog.vue'
import BlockNewsDetail from '~/components/blocks/BlockNewsDetail.vue'
import BlockAboutContent from '~/components/blocks/BlockAboutContent.vue'
import BlockContactForm from '~/components/blocks/BlockContactForm.vue'
import BlockDealerFinder from '~/components/blocks/BlockDealerFinder.vue'
import BlockSearchResults from '~/components/blocks/BlockSearchResults.vue'
import BlockCareersContent from '~/components/blocks/BlockCareersContent.vue'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const registry: Record<string, Component> = {
  pageHeading: BlockPageHeading,
  richText: BlockRichText,
  textLink: BlockAction,
  button: BlockAction,
  carousel: BlockCarousel,
  autoLayout: BlockAutoLayout,
  ctaBand: BlockCtaBand,
  imageBanner: BlockImageBanner,
  productsCatalog: BlockProductsCatalog,
  productDetail: BlockProductDetail,
  hybridCatalog: BlockHybridCatalog,
  hybridDetail: BlockProductDetail,
  cropJourney: BlockCropJourney,
  bossPage: BlockBossPage,
  tipsCatalog: BlockTipsCatalog,
  tipDetail: BlockTipDetail,
  newsCatalog: BlockNewsCatalog,
  newsDetail: BlockNewsDetail,
  aboutContent: BlockAboutContent,
  contactForm: BlockContactForm,
  dealerFinder: BlockDealerFinder,
  searchResults: BlockSearchResults,
  careersContent: BlockCareersContent,
}

const component = computed(() => registry[props.block.type] || null)
</script>

<template>
  <component :is="component" v-if="component" :block="block" :page-key="pageKey" />
</template>
