<script setup lang="ts">
import {
  asset,
  newsArticle,
  newsCards,
  type CardItem,
  type NewsArticle,
} from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'News & Articles | LEADS Agri Content Studio' })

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
  const article = newsArticle(slugFromPath(card.to)) || {
    to: card.to,
    title: card.title,
    summary: card.text,
    body: card.text,
    image: card.image,
  }

  return {
    card: JSON.parse(JSON.stringify(card)),
    article: JSON.parse(JSON.stringify(article)),
  }
}

const items = ref<NewsItem[]>(newsCards.map(buildItem))
const baseline = ref(JSON.stringify(items.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(items.value) !== baseline.value)

function addStory() {
  const number = items.value.length + 1
  const to = `/news/new-story-${number}`
  const card: CardItem = {
    title: 'New story headline',
    text: 'Add a short excerpt for the news card.',
    to,
    image: asset('news1') || '/leads/news1.webp',
  }

  items.value.push(buildItem(card))
}

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const [item] = items.value.splice(index, 1)
  if (item) items.value.splice(target, 0, item)
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(`Remove “${item.card.title || 'this story'}” and its article?`)) return
  items.value.splice(index, 1)
}

async function publish() {
  const paths = items.value.map(item => item.card.to.trim())

  if (paths.some(path => !path.startsWith('/news/'))) {
    push('Every story destination must start with /news/.', 'error')
    return
  }
  if (new Set(paths).size !== paths.length) {
    push('Two stories are using the same destination. Give each story a unique link.', 'error')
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

  try {
    await save('news', payload)
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('News cards and articles published to the website.')
  }
  catch {
    push('Could not publish news. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="News & Articles"
    description="Edit the homepage news cards, then complete the full article that opens from each card."
    icon="news"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/news" target="_blank">
        View news page
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" @click="addStory">
        <AdminIcon name="plus" :size="15" />
        Add story
      </button>
    </template>

    <div class="admin-repeat-list">
      <article v-for="(item, index) in items" :key="index" class="admin-repeat-card">
        <header class="admin-repeat-head">
          <div class="admin-repeat-title">
            <span class="admin-order-badge">{{ index + 1 }}</span>
            <strong>{{ item.card.title || 'Untitled story' }}</strong>
            <span class="admin-repeat-meta">{{ item.card.to }}</span>
          </div>
          <div class="admin-repeat-actions">
            <NuxtLink class="admin-btn admin-btn-ghost admin-btn-icon" :to="item.card.to" target="_blank" aria-label="Open article">
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move story up" :disabled="index === 0" @click="move(index, -1)">
              <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move story down" :disabled="index === items.length - 1" @click="move(index, 1)">
              <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-danger admin-btn-icon" type="button" aria-label="Remove story" @click="remove(index)">
              <AdminIcon name="trash" :size="15" />
            </button>
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <div class="admin-grid-2">
              <label class="admin-field">
                <span class="admin-label">Card headline</span>
                <input v-model="item.card.title" class="admin-input" type="text" placeholder="Short card headline">
              </label>
              <label class="admin-field">
                <span class="admin-label">Story link</span>
                <input v-model="item.card.to" class="admin-input" type="text" placeholder="/news/story-slug">
              </label>
            </div>

            <label class="admin-field">
              <span class="admin-label">Card excerpt</span>
              <textarea v-model="item.card.text" class="admin-textarea" placeholder="One or two lines shown on the homepage card." />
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
    </div>

    <button class="admin-btn admin-btn-ghost" type="button" style="margin-top: 14px;" @click="addStory">
      <AdminIcon name="plus" :size="15" />
      Add another story
    </button>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish news & articles" @save="publish" />
  </AdminModuleShell>
</template>
