<script setup lang="ts">
import {
  newsArticle,
  newsCards,
  type CardItem,
  type NewsArticle,
} from '~/data/content'
import { newsEvents } from '~/data/news-page'
import { uniquePagePath } from '~/utils/adminList'
import { clone } from '~/utils/clone'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'News & Articles' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

interface NewsItem {
  card: CardItem
  article: NewsArticle
}

function slugFromPath(path: string) {
  return path.replace(/^\/news\//, '').replace(/^\//, '')
}

function buildItem(card: CardItem): NewsItem {
  const found = newsArticle(slugFromPath(card.to))
  const article: NewsArticle = found
    ? { to: card.to, ...found }
    : { to: card.to, title: card.title, summary: card.text, body: card.text, image: card.image }

  return {
    card: { ...clone(card), event: card.event ?? newsEvents[card.to] ?? '' },
    article: clone(article),
  }
}

const items = ref<NewsItem[]>(newsCards.map(buildItem))
const selectedPath = ref(items.value[0]?.card.to ?? '')
const activeIndex = computed(() => items.value.findIndex(item => item.card.to === selectedPath.value))
const active = computed(() => items.value[activeIndex.value])
const published = computed(() => newsCards.some(card => card.to === selectedPath.value))
const headline = useTemplateRef<HTMLInputElement>('headline')
watch(items, () => {
  if (!active.value) selectedPath.value = items.value[0]?.card.to ?? ''
})
const { dirty, savedAt, history, markPublished, followPublished } = useModuleEdits(items, saving)
followPublished(['news'], () => newsCards.map(buildItem))
const runPublish = useAdminPublish(markPublished)

function addStory() {
  const to = uniquePagePath(items.value.map(item => item.card.to), '/news/new-story')
  const card: CardItem = {
    title: '',
    text: '',
    to,
    image: '',
  }

  items.value.push(buildItem(card))
  selectedPath.value = to
  nextTick(() => headline.value?.focus())
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(published.value ? `Archive “${item.card.title || 'this story'}” and its article when you publish?` : 'Discard this unpublished story?')) return
  push(published.value ? 'Story removed from the draft. Publish to archive it.' : 'Story draft discarded.', 'danger')
  items.value.splice(index, 1)
  selectedPath.value = items.value[index]?.card.to ?? items.value[index - 1]?.card.to ?? ''
}

async function publish() {
  const incomplete = items.value.find(item => !item.card.title.trim())
  if (incomplete) {
    selectedPath.value = incomplete.card.to
    nextTick(() => headline.value?.focus())
    push('Enter a headline for the selected story before publishing.', 'error')
    return
  }
  const paths = items.value.map(item => item.card.to.trim())

  if (paths.some(path => !path.startsWith('/news/'))) {
    push('Every story needs a page. Add the story again.', 'error')
    return
  }
  if (new Set(paths).size !== paths.length) {
    push('Two stories use the same page. Add the story again.', 'error')
    return
  }

  const payload = {
    cards: items.value.map(item => item.card),
    articles: items.value.map(item => ({
      to: item.card.to,
      title: item.article.title || item.card.title,
      summary: item.article.summary || item.card.text,
      body: item.article.body,
      image: item.card.image,
    })),
  }

  await runPublish(() => save('news', payload), {
    success: 'News cards and articles published to the website.',
    failure: 'Could not publish news. Please try again.',
  })
}
</script>

<template>
  <AdminModuleShell
    :saving="saving"
    title="News"
    description="Edit a story’s preview and full article, or manage Real Farmers reels."
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-soft" to="/admin/news/reels">
        <AdminIcon name="play" :size="15" /> Real Farmers reels
      </NuxtLink>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/news" target="_blank">
        View news page
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-primary" type="button" @click="addStory">
        <AdminIcon name="plus" :size="15" />
        Add story
      </button>
    </template>

    <div class="admin-repeat-list">
      <article v-if="active" :key="active.card.to" class="admin-panel">
        <div class="admin-panel-head">
          <label class="admin-field story-picker">
            <span class="admin-label">Choose a story</span>
            <select v-model="selectedPath" class="admin-select">
              <option v-for="(story, i) in items" :key="story.card.to" :value="story.card.to">
                {{ i + 1 }}. {{ story.card.title || 'Untitled story' }}
              </option>
            </select>
          </label>
          <div class="record-actions">
            <div class="story-order" role="group" aria-label="Story order">
              <span>Order {{ activeIndex + 1 }} of {{ items.length }}</span>
              <AdminListActions v-model="items" :index="activeIndex" label="story" />
            </div>
            <NuxtLink v-if="published" class="admin-btn admin-btn-ghost admin-btn-sm" :to="active.card.to" target="_blank">
              View article
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" @click="remove(activeIndex)">
              <AdminIcon :name="published ? 'archive' : 'trash'" :size="14"/>
              {{ published ? 'Archive story' : 'Discard draft' }}
            </button>
          </div>
        </div>

        <div class="admin-panel-body">
          <div class="admin-form-section">
            <h3><AdminIcon name="news" :size="18" />Story preview</h3>
            <p class="section-hint">Use a short headline and excerpt for the story card.</p>
            <label class="admin-field">
              <span class="admin-label">Card headline</span>
              <input ref="headline" v-model="active.card.title" class="admin-input" type="text" placeholder="Short card headline">
            </label>

            <div class="admin-grid-2">
              <label class="admin-field">
                <span class="admin-label">Card excerpt</span>
                <textarea v-model="active.card.text" class="admin-textarea" placeholder="One or two lines shown on the homepage card." />
              </label>
              <label class="admin-field">
                <span class="admin-label">Event details (optional)</span>
                <textarea v-model="active.card.event" class="admin-textarea" placeholder="Date and venue on the news page" />
              </label>
            </div>
            <AdminImageField v-model="active.card.image" label="Story image" />
          </div>

          <div class="admin-form-section">
            <h3><AdminIcon name="edit" :size="18" />Full article</h3>
            <p class="section-hint">Leave the headline or summary empty to use the text from the card.</p>

            <div class="admin-grid-2">
              <label class="admin-field">
                <span class="admin-label">Article headline</span>
                <input v-model="active.article.title" :placeholder="active.card.title" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Article summary</span>
                <input v-model="active.article.summary" :placeholder="active.card.text" class="admin-input" type="text">
              </label>
            </div>

            <label class="admin-field">
              <span class="admin-label">Article body</span>
              <textarea
                v-model="active.article.body"
                class="admin-textarea tall"
                placeholder="Write the full story. Blank lines are preserved on the article page."
              />
            </label>
          </div>
        </div>
      </article>

      <div v-if="!items.length" class="admin-empty">
        No news stories yet. Add the first story.
      </div>
    </div>

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :disabled="!dirty" :saved-at="savedAt" label="Publish news & articles" @save="publish" />
  </AdminModuleShell>
</template>

<style scoped>
.story-picker { flex: 1 1 330px; min-width: 0; }
.story-picker select { text-overflow: ellipsis; }
.admin-panel-head { align-items: end; gap: 14px 22px; }
.record-actions { max-width: 100%; padding-bottom: 3px; }
.story-order { display: flex; align-items: center; gap: 5px; padding-right: 14px; margin-right: 7px; border-right: 1px solid var(--ag-line); }
.story-order span { color: var(--ag-muted); margin-right: 5px; font-size: 12px; }
@media(max-width:880px) {
  .story-picker { flex-basis: 100%; }
  .record-actions { width: 100%; padding: 0; }
  .story-order { margin-right: auto; padding: 0; border: 0; }
}
@media(max-width:530px) {
  .story-order { width: 100%; }
  .story-order span { margin-right: auto; }
  .record-actions > .admin-btn { flex: 1; padding-inline: 7px; }
}
</style>
