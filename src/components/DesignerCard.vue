<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import type { DesignerSummary } from '@/types/api'

withDefaults(
  defineProps<{
    designer: DesignerSummary
    sizes?: string
  }>(),
  { sizes: '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw' },
)

const { t, locale } = useI18n()
</script>

<template>
  <article class="group">
    <RouterLink :to="{ name: 'designer', params: { locale, slug: designer.slug } }" class="flex flex-col focus-visible:outline-offset-4">
      <AppImage
        :media="designer.photo"
        :alt="designer.name"
        variant="card"
        :sizes="sizes"
        class="aspect-card [&_img]:duration-1000 [&_img]:group-hover:scale-[1.03] [&_img]:group-hover:opacity-80"
      />
      <div class="flex items-baseline justify-between gap-3 border-b border-grey-dark py-3">
        <h3 class="min-w-0 text-base leading-snug md:text-lg">{{ designer.name }}</h3>
        <span v-if="designer.projects_count !== undefined" class="shrink-0 text-xs text-grey-medium tabular-nums">
          {{ t('common.works', designer.projects_count) }}
        </span>
      </div>
      <p v-if="designer.title" class="pt-2 text-sm text-grey-medium">{{ designer.title }}</p>
    </RouterLink>
  </article>
</template>
