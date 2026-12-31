<script setup lang="ts">
import {
  asset,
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

useHead({ title: 'News & Articles | LEADS Agri Admin' })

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
const { dirty, savedAt, history, markPublished } = useModuleEdits(items, saving)
const runPublish = useAdminPublish(markPublished)

function addStory() {
  const to = uniquePagePath(items.value.map(item => item.card.to), '/news/new-story')
  const card: CardItem = {
    title: 'New story headline',
    text: 'Add a short excerpt for the news card.',
    to,
    image: asset('news1') || '/leads/news1.webp',
  }

  items.value.push(buildItem(card))
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(`Archive “${item.card.title || 'this story'}” and its article when you publish?`)) return
  items.value.splice(index, 1)
}

async function publish() {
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
    title="News & Articles"
    description="Edit the homepage news cards, then complete the full article that opens from each card."
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-soft" to="/admin/news/reels">
        <AdminIcon name="play" :size="15" /> Real Farmers reels
      </NuxtLink>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/news" target="_blank">
        View news page
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" @click="addStory">
        <AdminIcon name="plus" :size="15" />
        Add story
      </button>
    </template>

    <AdminRecordList noun="story" :labels="items.map(item => item.card.title)">
      <article v-for="(item, index) in items" :key="index" class="admin-repeat-card">
        <header class="admin-repeat-head">
          <div class="admin-repeat-title">
            <span class="admin-order-badge">{{ index + 1 }}</span>
            <strong>{{ item.card.title || 'Untitled story' }}</strong>
          </div>
          <div class="admin-repeat-actions">
            <NuxtLink class="admin-btn admin-btn-ghost admin-btn-icon" :to="item.card.to" target="_blank" aria-label="Open article">
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <AdminListActions v-model="items" :index="index" label="story" removable @remove="remove(index)" />
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <label class="admin-field">
              <span class="admin-label">Card headline</span>
              <input v-model="item.card.title" class="admin-input" type="text" placeholder="Short card headline">
            </label>

            <label class="admin-field">
              <span class="admin-label">Card excerpt</span>
              <textarea v-model="item.card.text" class="admin-textarea" placeholder="One or two lines shown on the homepage card." />
            </label>
            <label class="admin-field">
              <span class="admin-label">Event details (optional)</span>
              <textarea v-model="item.card.event" class="admin-textarea" placeholder="Date and venue on the news page" />
            </label>
          </div>

          <AdminImageField v-model="item.card.image" label="Story image" />
        </div>

        <div class="admin-form-section">
          <h3>Full article</h3>
          <p class="section-hint">This content appears on the article page after a visitor clicks the story.</p>

          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Article headline</span>
              <input v-model="item.article.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Article summary</span>
              <input v-model="item.article.summary" class="admin-input" type="text">
            </label>
          </div>

          <label class="admin-field">
            <span class="admin-label">Article body</span>
            <textarea
              v-model="item.article.body"
              class="admin-textarea tall"
              placeholder="Write the full story. Blank lines are preserved on the article page."
            />
          </label>
        </div>
      </article>

      <div v-if="!items.length" class="admin-empty">
        No news stories yet. Add the first story.
      </div>
    </AdminRecordList>

    <button class="admin-btn admin-btn-ghost" type="button" style="margin-top: 14px;" @click="addStory">
      <AdminIcon name="plus" :size="15" />
      Add another story
    </button>

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish news & articles" @save="publish" />
  </AdminModuleShell>
</template>
