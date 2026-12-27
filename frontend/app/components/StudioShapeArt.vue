<script setup lang="ts">
import { shapePaths, type ShapeKind } from '~/utils/studioShapes'

const props = withDefaults(defineProps<{
  kind: ShapeKind
  color: string
  image?: string
  outline?: number
  outlineColor?: string
  width?: number
  height?: number
}>(), { width: 100, height: 100 })

const clip = useId()
const clipUrl = 'url(#' + clip + ')'
const scale = computed(() => 'scale(' + props.width / 100 + ' ' + props.height / 100 + ')')
const path = computed(() => shapePaths[props.kind])
</script>

<template>
  <svg aria-hidden="true" :viewBox="'0 0 ' + width + ' ' + height" preserveAspectRatio="none" width="100%" height="100%">
    <path :d="path" :fill="color" :transform="scale" />
    <template v-if="image || outline">
      <defs><clipPath :id="clip"><path :d="path" :transform="scale" /></clipPath></defs>
      <g :clip-path="clipUrl">
        <image v-if="image" :href="image" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
        <!-- Clip the outer half of the stroke so the border stays inside the shape. -->
        <path v-if="outline" :d="path" :transform="scale" fill="none" :stroke="outlineColor || '#08733e'"
          :stroke-width="outline * 2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      </g>
    </template>
  </svg>
</template>
