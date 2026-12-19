<script setup lang="ts">
import AppImage from '@/components/ui/AppImage.vue'
import { shapeStyle, type Shape } from '@/lib/shapes'
import type { Media } from '@/types/api'

withDefaults(
  defineProps<{
    media: Media | null | undefined
    shape: Shape
    alt?: string
    variant?: 'card' | 'full' | 'thumb'
    sizes?: string
    eager?: boolean
  }>(),
  { alt: '', variant: 'full', sizes: '100vw', eager: false },
)
</script>

<template>
  <!-- Size it from outside: square shapes need a 1:1 box, the logomark a 3:1 box. -->
  <AppImage :media="media" :alt="alt" :variant="variant" :sizes="sizes" :eager="eager" class="shape" :style="shapeStyle(shape)" />
</template>
