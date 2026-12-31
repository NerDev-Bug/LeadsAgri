<script setup lang="ts">
import { setHomeCardLink, type StudioPage } from '~/data/content'
import { useEditor } from './editor'
import { blockDefinitions, homeBlockDefinitions, pageTitle, pageSummary, pageBackground } from './catalog'

const e = useEditor()
const layer = computed(() => e.layer)
const block = computed(() => e.layer?.block)
const schema = computed(() => e.graph.current.schema)
const fields = computed(() => {
  const definition = block.value && blockDefinitions[block.value.type]
  if (definition?.fields) return definition.fields
  if (block.value?.type === 'pageHeading' || e.page.custom) return [pageTitle, pageSummary, pageBackground]
  return (schema.value?.fields || []).filter(field => field.key !== '$body' || !e.page.blocks.length)
})
type PageField = Extract<keyof StudioPage, 'title' | 'summary' | 'backgroundImage' | 'image' | 'body' | 'ctaLabel' | 'ctaTo'>
function fieldValue(key: string) {
  return key.startsWith('$') ? e.page[key.slice(1) as PageField] : e.page.fields[key]
}
function change(key: string, value: string) {
  if (block.value && blockDefinitions[block.value.type]?.fields) block.value.props[key] = value
  else if (key.startsWith('$')) e.page[key.slice(1) as PageField] = value
  else e.page.fields[key] = value
}
const values = computed(() => block.value && blockDefinitions[block.value.type]?.fields ? block.value.props :
  Object.fromEntries(fields.value.map(field => [field.key, fieldValue(field.key)])))
const home = computed(() => homeBlockDefinitions[layer.value?.type || '']?.key)
const card = computed(() => {
  const index = e.hit?.cardIndex
  if (index == null || index < 0) return
  if (home.value === 'solutions') return e.site.cards.crops[index]
  if (home.value === 'tips') return e.site.cards.tips[index]
})
const slideIndex = ref(e.hit?.slide || 0)
const slide = computed(() => e.site.slides[slideIndex.value])
watch(() => e.hit?.slide, index => { slideIndex.value = index || 0 })
watch(slideIndex, index => e.post('slide', { index }))
</script>

<template>
  <div class="wb-fields">
    <template v-if="e.main">
      <p>This instance shares its content with {{ e.main.block.componentName }}. Its appearance can be adjusted independently.</p>
      <button class="wb-action" @click="e.openSource">Edit main component</button>
    </template>
    <template v-else-if="e.shapes.selected">
      <label>Shape text<input v-model="e.shapes.selected.text" class="admin-input"></label>
      <AdminImageField :model-value="e.shapes.selected.image || ''" label="Shape image" @update:model-value="e.shapes.selected.image = $event" />
      <label>Destination<AdminDestinationSelect :model-value="e.shapes.selected.linkTo || ''" optional :destinations="e.destinations" @update:model-value="e.shapes.selected.linkTo = $event" /></label>
      <label v-if="e.shapes.selected.linkTo">Accessible name<input v-model="e.shapes.selected.linkLabel" class="admin-input"></label>
    </template>
    <AdminStudioHeaderFields v-else-if="e.selected === 'header'" v-model="e.site.studio.header" v-model:background="e.site.studio.theme.headerBackground" :destinations="e.destinations" />
    <template v-else-if="e.selected === 'footer'">
      <AdminImageField v-model="e.site.studio.theme.footerLogo" label="Footer logo" />
      <AdminImageField v-model="e.site.studio.theme.footerWave" label="Footer artwork" />
      <label v-for="(_,field) in e.site.studio.footer" :key="field">{{ field.replace(/[A-Z]/g, ' $&') }}
        <input v-model="e.site.studio.footer[field]" class="admin-input">
      </label>
      <AdminFooterFields v-model="e.site.footer" :destinations="e.destinations" />
    </template>
    <template v-else-if="home === 'hero' && slide">
      <label>Banner<select v-model="slideIndex" class="admin-select">
        <option v-for="(item,index) in e.site.slides" :key="index" :value="index">{{ index + 1 }} · {{ item.label }}</option>
      </select></label>
      <AdminImageField :key="slideIndex" v-model="slide.image" label="Banner image" />
      <label>Title<textarea v-model="slide.title" class="admin-textarea" /></label>
      <label>Description<textarea v-model="slide.description" class="admin-textarea" /></label>
      <label>Button text<input v-model="slide.cta" class="admin-input"></label>
      <label>Button link<AdminDestinationSelect :model-value="slide.to" :destinations="e.destinations" @update:model-value="slide.to = $event; slide.external = $event.startsWith('https://')" /></label>
      <label>Banner label<input v-model="slide.label" class="admin-input"></label>
      <NuxtLink class="wb-action" to="/admin-builder/hero">Manage banners</NuxtLink>
    </template>
    <template v-else-if="card">
      <AdminImageField v-model="card.image" label="Card image" />
      <label v-if="home === 'solutions'">Card title<input v-model="card.homeTitle" :placeholder="card.title" class="admin-input"></label>
      <label v-else>Card title<input v-model="card.title" class="admin-input"></label>
      <label>Card text<textarea v-model="card.text" class="admin-textarea" /></label>
      <label>Card link<AdminDestinationSelect :model-value="card.homeTo || card.to" :destinations="e.destinations" @update:model-value="setHomeCardLink(card, $event)" /></label>
    </template>
    <AdminStudioHomeFields v-else-if="home" :section="home" :field="e.hit?.field" :part="e.hit?.isImage && e.hit.field ? 'image' : undefined"
      v-model="e.site.homepage" v-model:fields="e.page.fields" v-model:theme="e.site.studio.theme" :destinations="e.destinations" />
    <AdminStudioAutoLayout v-else-if="block?.type === 'autoLayout'" v-model="block.props" :destinations="e.destinations" :initial-index="e.hit?.cardIndex" />
    <AdminStudioCarousel v-else-if="block?.type === 'carousel'" v-model="block.props.slides" :destinations="e.destinations" :initial-index="e.hit?.slide"
      @select="e.post('carousel-slide', { blockId: block.id, index: $event })" />
    <template v-else-if="e.pageId === 'home' && !layer">
      <button v-for="node in e.graph.layers" :key="node.id" class="wb-action" @click="e.select(node.id, undefined, true)">
        <AdminIcon :name="node.icon" :size="15" />{{ node.name }}<AdminIcon name="chevronRight" :size="14" />
      </button>
    </template>
    <template v-else>
      <AdminStudioFields :fields="fields" :values="values" :destinations="e.destinations" @change="change" />
      <template v-if="!block || blockDefinitions[block.type]?.functional">
        <AdminStudioStories v-if="schema?.blocks" v-model="e.page.blocks" />
        <NuxtLink prefetch-on="interaction" v-if="schema?.advancedTo" :to="schema.advancedTo" class="wb-action">{{ schema.advancedLabel }}</NuxtLink>
      </template>
    </template>
  </div>
</template>
