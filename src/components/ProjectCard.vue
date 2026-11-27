<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import type { ProjectSummary } from '@/types/api'

withDefaults(
  defineProps<{
    project: ProjectSummary
    /** "01", "02"… shown before the title. */
    number?: string
    sizes?: string
    /** Classes for the image box: its ratio. */
    mediaClass?: string
    /** "card" uses the 4:5 crop, "full" the uncropped image (for wide frames). */
    variant?: 'card' | 'full'
  }>(),
  { sizes: '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw', mediaClass: 'aspect-card', variant: 'card' },
)

const { locale } = useI18n()
</script>

<template>
  <article class="group">
    <RouterLink :to="{ name: 'project', params: { locale, slug: project.slug } }" class="flex flex-col focus-visible:outline-offset-4">
      <AppImage
        :media="project.cover"
        :alt="project.title"
        :variant="variant"
        :mobile-variant="variant === 'full' ? 'preview' : undefined"
        :sizes="sizes"
        class="[&_img]:duration-1000 [&_img]:group-hover:scale-[1.03] [&_img]:group-hover:opacity-80"
        :class="mediaClass"
      />
      <div class="flex items-baseline gap-3 border-b border-grey-dark py-3">
        <span v-if="number" class="text-xs font-light text-grey-medium tabular-nums">{{ number }}</span>
        <h3 class="min-w-0 flex-1 text-base leading-snug">{{ project.title }}</h3>
        <span class="text-xs text-grey-medium tabular-nums">{{ project.year }}</span>
      </div>
      <p v-if="project.designers.length" class="pt-2 text-sm text-grey-medium">
        {{ project.designers.map((designer) => designer.name).join(', ') }}
      </p>
    </RouterLink>
  </article>
</template>
