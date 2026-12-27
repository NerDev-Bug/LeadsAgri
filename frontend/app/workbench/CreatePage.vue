<script setup lang="ts">
import { useEditor } from './editor'
import { genericBlocks } from './catalog'
import { slugify } from '~/utils/slug'
import { studioDevices } from '~/utils/studioDevices'
import { usePageFlow } from './flow'

const e = useEditor()
const flow = usePageFlow()
const device = ref(e.devices)
const connect = ref(false)
const modal = useTemplateRef('modal')
const title = ref('')
const type = ref('richText')
const link = ref(false)
const message = ref('')
const slug = ref('')
watch(title, value => {
  slug.value = slugify(value)
})
function submit() {
  const label = title.value.trim()
  const from = connect.value && flow.canAdd ? (path: string) => flow.linkPage(path, label) : undefined
  message.value = e.createPage(label, slug.value, type.value, link.value, device.value, from) || ''
}
onMounted(() => modal.value?.showModal())
</script>

<template>
  <dialog ref="modal" class="create" aria-label="New page" @cancel="e.creating = false">
    <form class="wb-fields" @submit.prevent="submit">
      <h2>New page</h2>
      <label>Page title<input v-model="title" class="admin-input" required autofocus maxlength="100"></label>
      <label>Address<input v-model="slug" class="admin-input" required placeholder="page-address" maxlength="120"></label>
      <label>First block<select v-model="type" class="admin-select">
        <option v-for="block in genericBlocks.filter(b => b.type !== 'pageHeading')" :key="block.type" :value="block.type">{{ block.label }}</option>
      </select></label>
      <label>Screen size<select v-model="device" class="admin-select">
        <option v-for="d in studioDevices" :key="d.key" :value="d.key">{{ d.label }} · {{ d.width }} px</option>
      </select></label>
      <label v-if="flow.canAdd && flow.current.id !== 'header'" class="inline"><input v-model="connect" type="checkbox">Link from {{ flow.current.name }}</label>
      <label class="inline"><input v-model="link" type="checkbox">Add to main menu</label>
      <p v-if="message" role="alert">{{ message }}</p>
      <div class="inline"><button type="button" class="wb-action" @click="e.creating = false">Cancel</button><button class="admin-btn admin-btn-primary" type="submit">Create page</button></div>
    </form>
  </dialog>
</template>
<style scoped>
.create { width: min(375px,94vw); border: none; border-radius: 15px; margin: auto; padding: 10px; max-height: 92dvh; overflow-y: auto; }
.create::backdrop { background: #13291f70; }
.inline { display: flex; gap: 8px; align-items: center; justify-content: flex-end; }
label.inline { justify-content: flex-start; }
p { color: #b22312; }
h2 { font-size: 19px; font-weight: 650; }
</style>
