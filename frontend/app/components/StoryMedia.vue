<script setup lang="ts">
const props = withDefaults(defineProps<{
  image?: string
  video?: string
  alt?: string
  playable?: boolean
  playVariant?: 'dark' | 'light'
  imageClass?: string
  playClass?: string
}>(), {
  image: '',
  video: '',
  alt: '',
  playable: false,
  playVariant: 'dark',
  imageClass: '',
  playClass: 'top-1/2 left-1/2',
})

const playButton = computed(() => props.playVariant === 'light'
  ? 'border-[3px] border-white bg-white/30 shadow-[0_4px_16px_rgb(0_40_20_/_16%)]'
  : 'border-[3px] border-white bg-black/45 shadow-[0_6px_18px_rgb(0_40_20_/_18%)]')

const playing = ref(false)
const hasVideo = computed(() => Boolean(props.video))
const hasImage = computed(() => Boolean(props.image))
const empty = computed(() => !hasVideo.value && !hasImage.value)

function play() {
  if (hasVideo.value) playing.value = true
}
</script>

<template>
  <div class="relative h-full w-full overflow-hidden bg-[#e7f0e4]">
    <video
      v-if="hasVideo && playing"
      class="block h-full w-full object-cover"
      :class="imageClass"
      :src="video"
      :poster="image || undefined"
      controls
      autoplay
      playsinline
    />
    <img
      v-else-if="hasImage"
      class="block h-full w-full object-cover"
      :class="imageClass"
      :src="image"
      :alt="alt"
    >
    <div
      v-else
      class="grid h-full min-h-full w-full place-items-center bg-[#eef5ea] px-4 text-center text-[15px] font-semibold text-[#3d6a4c]"
    >
      No video/Photo for now
    </div>

    <button
      v-if="playable && hasVideo && !playing"
      class="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-0"
      :class="[playButton, playClass, playVariant === 'light' ? 'size-[82px] max-[640px]:size-[56px]' : 'size-[62px]']"
      type="button"
      aria-label="Play video"
      @click="play"
    >
      <svg class="ml-0.5 fill-white" :class="playVariant === 'light' ? 'size-8 max-[640px]:size-6' : 'size-6'" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5.5v13l11-6.5L8 5.5Z" />
      </svg>
    </button>
    <span
      v-else-if="playable && hasImage && !hasVideo"
      class="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
      :class="[playButton, playClass, playVariant === 'light' ? 'size-[82px] max-[640px]:size-[56px]' : 'size-[62px]']"
      aria-hidden="true"
    >
      <svg class="ml-0.5 fill-white" :class="playVariant === 'light' ? 'size-8 max-[640px]:size-6' : 'size-6'" viewBox="0 0 24 24">
        <path d="M8 5.5v13l11-6.5L8 5.5Z" />
      </svg>
    </span>
    <span v-if="empty" class="sr-only">No video or photo for now</span>
  </div>
</template>
