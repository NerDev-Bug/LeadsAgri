<script setup lang="ts">
import {
  dealerIntro,
  farmers,
  newsIntro,
  searchPlaceholder,
  seeds,
  seedsIntro,
  solutions,
  tipsIntro,
  type HomepageSettings,
} from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Homepage Sections | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const form = ref<HomepageSettings>({
  solutions: JSON.parse(JSON.stringify(solutions)),
  seeds: JSON.parse(JSON.stringify(seedsIntro)),
  seedCards: JSON.parse(JSON.stringify(seeds)),
  tips: JSON.parse(JSON.stringify(tipsIntro)),
  farmers: JSON.parse(JSON.stringify(farmers)),
  dealer: JSON.parse(JSON.stringify(dealerIntro)),
  news: JSON.parse(JSON.stringify(newsIntro)),
  searchPlaceholder: searchPlaceholder.value,
})
const seedDestinations = useAdminDestinations(() => form.value.seedCards.map(card => ({
  label: card.title || 'Seed variety',
  to: card.to,
})))

const baseline = ref(JSON.stringify(form.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(form.value) !== baseline.value)

async function publish() {
  try {
    await save('homepage', form.value)
    baseline.value = JSON.stringify(form.value)
    savedAt.value = 'just now'
    push('Homepage sections published to the website.')
  }
  catch {
    push('Could not publish homepage sections. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Homepage Sections"
    description="Update the headings, supporting copy, search prompt, and calls to action across the homepage."
    icon="layout"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/" target="_blank">
        View homepage
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
    </template>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Search and crop solutions</h2>
          <p>The first content a visitor sees below the hero banner.</p>
        </div>
        <AdminIcon name="search" :size="17" style="color: #71906f;" />
      </div>
      <div class="admin-panel-body">
        <div class="admin-form-section">
          <h3>Smart search</h3>
          <label class="admin-field">
            <span class="admin-label">Search placeholder</span>
            <input v-model="form.searchPlaceholder" class="admin-input" type="text" placeholder="What do you need help with today?">
            <span class="admin-help">Shown inside the homepage search field.</span>
          </label>
        </div>

        <div class="admin-form-section">
          <h3>Solutions by Crop</h3>
          <p class="section-hint">The section that introduces the six crop cards.</p>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.solutions.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="form.solutions.text" class="admin-textarea" />
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Homepage feature bands</h2>
          <p>Seeds, knowledge, and farmer stories.</p>
        </div>
        <AdminIcon name="sprout" :size="17" style="color: #71906f;" />
      </div>
      <div class="admin-panel-body">
        <div class="admin-form-section">
          <h3>Hybrid Rice Seeds band</h3>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.seeds.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Button text</span>
              <input v-model="form.seeds.cta" class="admin-input" type="text">
            </label>
            <label class="admin-field admin-field-full">
              <span class="admin-label">Text</span>
              <textarea v-model="form.seeds.text" class="admin-textarea" />
            </label>
          </div>

          <div class="admin-repeat-list" style="margin-top: 4px;">
            <div v-for="(seed, index) in form.seedCards" :key="index" class="admin-repeat-card">
              <div class="admin-repeat-grid">
                <div class="admin-repeat-copy">
                  <div class="admin-repeat-title">
                    <span class="admin-order-badge">{{ index + 1 }}</span>
                    <strong>{{ seed.title || 'Seed variety' }}</strong>
                  </div>
                  <label class="admin-field">
                    <span class="admin-label">Variety name</span>
                    <input v-model="seed.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Link</span>
                    <AdminDestinationSelect v-model="seed.to" :destinations="seedDestinations" />
                  </label>
                </div>
                <AdminImageField v-model="seed.image" label="Seed image" />
              </div>
            </div>
          </div>
        </div>

        <div class="admin-form-section">
          <h3>Kaagapay Tips band</h3>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.tips.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="form.tips.text" class="admin-textarea" />
            </label>
          </div>
        </div>

        <div class="admin-form-section">
          <h3>Real Farmers band</h3>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.farmers.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="form.farmers.text" class="admin-textarea" />
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <div>
          <h2>Dealer locator and news</h2>
          <p>Lower homepage sections that lead into deeper pages.</p>
        </div>
        <AdminIcon name="pin" :size="17" style="color: #71906f;" />
      </div>
      <div class="admin-panel-body">
        <div class="admin-form-section">
          <h3>Where to Buy band</h3>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.dealer.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Button text</span>
              <input v-model="form.dealer.cta" class="admin-input" type="text">
            </label>
            <label class="admin-field admin-field-full">
              <span class="admin-label">Text</span>
              <textarea v-model="form.dealer.text" class="admin-textarea" />
            </label>
          </div>
        </div>

        <div class="admin-form-section">
          <h3>Latest News band</h3>
          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="form.news.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="form.news.text" class="admin-textarea" />
            </label>
          </div>
        </div>
      </div>
    </div>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish homepage sections" @save="publish" />
  </AdminModuleShell>
</template>
