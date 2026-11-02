<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import DesignerCard from '@/components/DesignerCard.vue'
import AppImage from '@/components/ui/AppImage.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import HoverPreview from '@/components/ui/HoverPreview.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import ViewToggle from '@/components/ui/ViewToggle.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { chapterNumber } from '@/composables/useFolio'
import { useViewMode } from '@/composables/useViewMode'
import { apiGet } from '@/lib/api'
import type { DesignerSummary, Resource } from '@/types/api'

const { t, locale } = useI18n()

const { data, error, loading, reload } = useAsyncData(() => apiGet<Resource<DesignerSummary[]>>('/designers'))
const viewMode = useViewMode('tlp-designers-view', 'grid')
const active = shallowRef<DesignerSummary | null>(null)

useHead({
  title: () => t('designers.title'),
  meta: [{ name: 'description', content: () => t('designers.intro') }],
})
</script>

<template>
  <div class="pb-24 md:pb-32">
    <PageHeader :eyebrow="t('folio.chapter', { number: chapterNumber('designers') })" :title="t('designers.title')" :intro="t('designers.intro')" />

    <ErrorState v-if="error" @retry="reload" />
    <div v-else class="flex flex-col gap-8 px-page pt-6 md:gap-10 md:pt-8">
      <div class="flex items-center justify-between gap-unit">
        <p class="text-sm text-grey-medium" aria-live="polite">{{ data ? t('common.designers', data.data.length) : '' }}</p>
        <ViewToggle v-model="viewMode" />
      </div>

      <!-- Portraits, like a gallery of the collective -->
      <div v-if="viewMode === 'grid'" class="grid grid-cols-2 gap-x-unit gap-y-12 md:grid-cols-3 xl:grid-cols-4">
        <DesignerCard v-for="designer in data?.data ?? []" :key="designer.id" v-reveal :designer="designer" />
        <template v-if="loading && !data">
          <div v-for="index in 8" :key="index" class="flex flex-col gap-3" aria-hidden="true">
            <div class="aspect-card animate-pulse bg-white/5" />
            <div class="h-4 w-2/3 animate-pulse bg-white/10" />
          </div>
        </template>
      </div>

      <!-- Typographic index with a portrait following the pointer -->
      <div
        v-else
        class="[--cols-md-fine:3rem_minmax(0,3fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_4rem] [--cols-md:3rem_4rem_minmax(0,3fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_4rem] [--cols-sm:1.75rem_3.25rem_minmax(0,1fr)_auto]"
      >
        <div aria-hidden="true" class="index-row hidden border-b border-grey-dark pb-3 text-sm font-light text-grey-medium md:grid">
          <span>{{ t('index.number') }}</span>
          <span class="index-thumb" />
          <span>{{ t('index.name') }}</span>
          <span>{{ t('index.role') }}</span>
          <span>{{ t('index.location') }}</span>
          <span class="text-right">{{ t('index.works') }}</span>
        </div>

        <ol class="index-list" @mouseleave="active = null">
          <li v-for="(designer, position) in data?.data ?? []" :key="designer.id">
            <RouterLink
              :to="{ name: 'designer', params: { locale, slug: designer.slug } }"
              class="index-row index-link group"
              @mouseenter="active = designer"
              @focus="active = designer"
              @blur="active = null"
            >
              <span class="self-start pt-1 text-sm font-light text-grey-medium tabular-nums md:self-center md:pt-0">{{ String(position + 1).padStart(2, '0') }}</span>
              <AppImage :media="designer.photo" variant="card" sizes="64px" class="index-thumb aspect-card" />
              <span class="flex min-w-0 flex-col gap-1">
                <span class="text-2xl leading-tight transition-transform duration-300 md:text-h1 md:group-hover:translate-x-2">{{ designer.name }}</span>
                <span class="text-sm text-grey-medium md:hidden">{{ [designer.title, designer.location].filter(Boolean).join(' — ') }}</span>
              </span>
              <span class="hidden text-sm text-grey-light md:block">{{ designer.title }}</span>
              <span class="hidden text-sm text-grey-light md:block">{{ designer.location }}</span>
              <span class="self-start pt-1 text-right text-sm text-grey-medium tabular-nums md:self-center md:pt-0">{{ designer.projects_count ?? '' }}</span>
            </RouterLink>
          </li>
        </ol>

        <HoverPreview :media="active?.photo ?? null" />
      </div>
    </div>
  </div>
</template>
