<script setup lang="ts">
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import HoverPreview from '@/components/ui/HoverPreview.vue'
import type { ProjectSummary } from '@/types/api'

withDefaults(
  defineProps<{
    projects: ProjectSummary[]
    loading?: boolean
    /** Number of skeleton rows shown while loading. */
    placeholders?: number
    /** Number of the first row. */
    startAt?: number
    showHeader?: boolean
  }>(),
  { loading: false, placeholders: 6, startAt: 1, showHeader: true },
)

const { t, locale } = useI18n()
const active = shallowRef<ProjectSummary | null>(null)

function numberOf(position: number, startAt: number): string {
  return String(position + startAt).padStart(2, '0')
}
</script>

<template>
  <div
    class="[--cols-md-fine:3rem_minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.1fr)_3.5rem] [--cols-md:3rem_4rem_minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.1fr)_3.5rem] [--cols-sm:1.75rem_3.25rem_minmax(0,1fr)_auto]"
  >
    <div v-if="showHeader" aria-hidden="true" class="index-row hidden border-b border-grey-dark pb-3 text-sm font-light text-grey-medium md:grid">
      <span>{{ t('index.number') }}</span>
      <span class="index-thumb" />
      <span>{{ t('index.title') }}</span>
      <span>{{ t('index.designers') }}</span>
      <span>{{ t('index.location') }}</span>
      <span class="text-right">{{ t('index.year') }}</span>
    </div>

    <ol class="index-list" @mouseleave="active = null">
      <li v-for="(project, position) in projects" :key="project.id">
        <RouterLink
          :to="{ name: 'project', params: { locale, slug: project.slug } }"
          class="index-row index-link group"
          @mouseenter="active = project"
          @focus="active = project"
          @blur="active = null"
        >
          <span class="self-start pt-1 text-sm font-light text-grey-medium tabular-nums md:self-center md:pt-0">{{ numberOf(position, startAt) }}</span>
          <AppImage :media="project.cover" variant="thumb" sizes="64px" class="index-thumb aspect-card" />
          <span class="flex min-w-0 flex-col gap-1">
            <span class="text-xl leading-tight transition-transform duration-300 md:text-h2 md:group-hover:translate-x-2">{{ project.title }}</span>
            <span class="text-sm text-grey-medium md:hidden">
              {{ [project.designers.map((designer) => designer.name).join(', '), project.location].filter(Boolean).join(' — ') }}
            </span>
          </span>
          <span class="hidden truncate text-sm text-grey-light md:block">{{ project.designers.map((designer) => designer.name).join(', ') }}</span>
          <span class="hidden truncate text-sm text-grey-light md:block">{{ project.location }}</span>
          <span class="self-start pt-1 text-right text-sm text-grey-medium tabular-nums md:self-center md:pt-0">{{ project.year }}</span>
        </RouterLink>
      </li>
    </ol>

    <template v-if="loading">
      <div v-for="index in placeholders" :key="`placeholder-${index}`" class="index-row border-b border-grey-dark py-5" aria-hidden="true">
        <span class="h-3 w-5 animate-pulse bg-white/10" />
        <span class="index-thumb aspect-card animate-pulse bg-white/10" />
        <span class="h-6 w-2/3 animate-pulse bg-white/10" />
        <span class="hidden h-3 w-1/2 animate-pulse bg-white/10 md:block" />
        <span class="hidden h-3 w-1/2 animate-pulse bg-white/10 md:block" />
        <span class="h-3 w-8 animate-pulse justify-self-end bg-white/10" />
      </div>
    </template>

    <HoverPreview :media="active?.cover ?? null" />
  </div>
</template>
