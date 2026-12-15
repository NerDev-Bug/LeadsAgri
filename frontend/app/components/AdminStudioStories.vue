<script setup lang="ts">
import type { StudioBlock } from '~/data/content'
const stories = defineModel<StudioBlock[]>({ required: true })
</script>

<template>
  <div class="builder-inspector-group">
    <h3>Stories</h3>
    <div v-for="(story, index) in stories" :key="index" class="builder-block-card">
      <label class="admin-field">
        <span class="admin-label">Story title</span>
        <input v-model="story.title" class="admin-input" type="text">
      </label>
      <label class="admin-field">
        <span class="admin-label">Story text</span>
        <textarea v-model="story.body" class="admin-textarea" />
      </label>
      <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" @click="stories.splice(index, 1)">
        <AdminIcon name="trash" :size="13" /> Remove story
      </button>
    </div>
    <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="stories.push({ title: 'New story', body: '' })">
      <AdminIcon name="plus" :size="13" /> Add story
    </button>
  </div>
</template>
