<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

import AppImage from '@/components/ui/AppImage.vue'
import type { Media } from '@/types/api'

const props = withDefaults(
  defineProps<{
    /** The image of the row under the pointer, or null. */
    media: Media | null
    variant?: 'card' | 'full'
  }>(),
  { variant: 'card' },
)

/** Only where a mouse can hover; touch screens show thumbnails in the rows instead. */
const QUERY = '(min-width: 48rem) and (pointer: fine)'

const enabled = ref(false)
const box = ref<HTMLElement | null>(null)
/** Keeps the last image during the fade-out. */
const shown = shallowRef<Media | null>(null)

let targetX = 0
let targetY = 0
let x = 0
let y = 0
let frame = 0
let smooth = true

function place(): void {
  const element = box.value

  if (!element) {
    return
  }

  const width = element.offsetWidth
  const height = element.offsetHeight
  // Sits to the right of the pointer, or to the left near the right edge.
  const left = x + 32 + width > window.innerWidth - 16 ? x - 32 - width : x + 32
  const top = Math.min(Math.max(y - height / 2, 16), window.innerHeight - height - 16)

  element.style.transform = `translate3d(${left}px, ${top}px, 0)`
}

function tick(): void {
  x += (targetX - x) * 0.2
  y += (targetY - y) * 0.2
  place()

  frame = Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5 ? requestAnimationFrame(tick) : 0
}

function onPointerMove(event: PointerEvent): void {
  targetX = event.clientX
  targetY = event.clientY

  if (!smooth || props.media === null) {
    x = targetX
    y = targetY
    place()

    return
  }

  frame ||= requestAnimationFrame(tick)
}

watch(
  () => props.media,
  (media, previous) => {
    if (media) {
      shown.value = media
    }

    // A new hover starts at the pointer instead of gliding in from the last spot.
    if (media && !previous) {
      x = targetX
      y = targetY
      place()
    }
  },
)

onMounted(() => {
  enabled.value = window.matchMedia(QUERY).matches
  smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (enabled.value) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointerMove)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <Teleport v-if="enabled" to="body">
    <div
      ref="box"
      aria-hidden="true"
      class="pointer-events-none fixed top-0 left-0 z-30 w-[clamp(200px,17vw,320px)] transition-opacity duration-300"
      :class="media ? 'opacity-100' : 'opacity-0'"
    >
      <AppImage v-if="shown" :key="shown.id" :media="shown" :variant="variant" sizes="320px" eager class="aspect-card" />
    </div>
  </Teleport>
</template>
