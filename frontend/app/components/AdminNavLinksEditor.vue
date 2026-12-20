<script setup lang="ts">
import type { FooterLink } from '~/data/content'
import type { AdminDestination } from '~/composables/useAdminDestinations'
import { siteFocus } from '~/utils/siteFocus'

const props = withDefaults(defineProps<{
  destinations: AdminDestination[]
  title?: string
  addLabel?: string
}>(), {
  title: 'Menu links',
  addLabel: 'Add link',
})
const links = defineModel<FooterLink[]>({ required: true })
const editing = ref<number | 'new' | null>(null)

function pageName(to: string) {
  const target = props.destinations.find(page => page.to === to)
  return target?.group === 'Page sections' ? target.label.replace(/^.*? · \d+\. /, '') : target?.label
}

function choose(to: string, index?: number) {
  const label = pageName(to) || to.replace(/^https:\/\//, '').split('/')[0] || 'New link'
  if (index === undefined) {
    links.value = [...links.value, { label, to }]
    editing.value = null
    return
  }
  const old = links.value[index]!
  const automatic = !old.label.trim() || old.label === 'New link' || old.label === pageName(old.to)
  links.value[index] = { ...old, label: automatic ? label : old.label, to }
}
</script>

<template>
  <div class="admin-link-editor">
    <div class="admin-link-editor-head">
      <strong>{{ title }}</strong>
      <button v-if="!siteFocus.enabled" class="admin-btn admin-btn-soft admin-btn-sm" type="button" :aria-expanded="editing === 'new'"
        @click="editing = editing === 'new' ? null : 'new'">
        <AdminIcon :name="editing === 'new' ? 'close' : 'plus'" :size="13" />
        {{ editing === 'new' ? 'Cancel' : addLabel }}
      </button>
    </div>
    <label v-if="editing === 'new'" class="admin-field">
      <span class="admin-label">Page to add</span>
      <AdminDestinationSelect model-value="" :destinations="destinations" @update:model-value="choose($event)" />
    </label>
    <small v-else-if="siteFocus.enabled">Drag to reorder. Select a link to rename it.</small>
    <small v-else-if="links.length > 1">Drag a handle to move a link. Select a link to edit it.</small>
    <AdminLinkList :items="links" :fixed="siteFocus.enabled" @change="links = $event; editing = null">
      <template #default="{ link, index }">
        <div class="admin-link-fields">
          <button type="button" class="admin-link-name" :aria-expanded="editing === index" @click="editing = editing === index ? null : index">
            <span>{{ link.label || 'Link name' }}</span>
            <AdminIcon :name="editing === index ? 'close' : 'edit'" :size="14" />
          </button>
          <template v-if="editing === index">
            <label v-if="!siteFocus.enabled" class="admin-field">
              <span class="admin-label">Page</span>
              <AdminDestinationSelect :model-value="link.to" :destinations="destinations" @update:model-value="choose($event, index)" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Link label</span>
              <input v-model="link.label" class="admin-input" type="text">
            </label>
          </template>
        </div>
      </template>
    </AdminLinkList>
  </div>
</template>
