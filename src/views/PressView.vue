<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import HoverPreview from '@/components/ui/HoverPreview.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { chapterNumber } from '@/composables/useFolio'
import { apiGet } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Paginated, PressItem } from '@/types/api'

const { t, locale } = useI18n()

const items = ref<PressItem[]>([])
const page = ref(1)
const lastPage = ref(1)
const loading = ref(true)
const failed = ref(false)
const active = shallowRef<PressItem | null>(null)

async function load(targetPage: number): Promise<void> {
  loading.value = true
  failed.value = false

  try {
    const response = await apiGet<Paginated<PressItem>>('/press', { page: targetPage, per_page: 12 })

    items.value = targetPage === 1 ? response.data : [...items.value, ...response.data]
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

watch(locale, () => load(1), { immediate: true })

const isEmpty = computed(() => !loading.value && !failed.value && items.value.length === 0)

useHead({
  title: () => t('press.title'),
  meta: [{ name: 'description', content: () => t('press.intro') }],
})
</script>

<template>
  <div class="pb-24 md:pb-32">
    <PageHeader :eyebrow="t('folio.chapter', { number: chapterNumber('press') })" :title="t('press.title')" :intro="t('press.intro')" />

    <ErrorState v-if="failed && items.length === 0" @retry="load(1)" />
    <p v-else-if="isEmpty" class="px-page pt-10 text-grey-medium">{{ t('press.empty') }}</p>

    <div
      v-else
      class="px-page pt-10 [--cols-md-fine:11rem_12rem_minmax(0,1fr)_auto] [--cols-md:11rem_4rem_12rem_minmax(0,1fr)_auto] [--cols-sm:3.25rem_minmax(0,1fr)]"
    >
      <div aria-hidden="true" class="index-row hidden border-b border-grey-dark pb-3 text-sm font-light text-grey-medium md:grid">
        <span>{{ t('index.date') }}</span>
        <span class="index-thumb" />
        <span>{{ t('index.publication') }}</span>
        <span>{{ t('index.title') }}</span>
        <span />
      </div>

      <ul class="index-list" @mouseleave="active = null">
        <li v-for="item in items" :key="item.id" class="index-row index-link group" @mouseenter="active = item">
          <span class="hidden text-sm text-grey-medium tabular-nums md:block">{{ formatDate(item.published_on, locale) }}</span>
          <AppImage :media="item.image" variant="thumb" sizes="64px" class="index-thumb aspect-card self-start" />
          <span class="hidden text-sm text-grey-light md:block">{{ item.publication }}</span>
          <div class="flex min-w-0 flex-col gap-2">
            <p class="text-sm text-grey-medium md:hidden">{{ formatDate(item.published_on, locale) }} — {{ item.publication }}</p>
            <h2 class="text-xl leading-snug md:text-h2">{{ item.title }}</h2>
            <p v-if="item.excerpt" class="line-clamp-2 max-w-3xl text-sm leading-relaxed text-grey-medium">{{ item.excerpt }}</p>
            <div class="flex gap-5 text-sm md:hidden">
              <a v-if="item.url" :href="item.url" target="_blank" rel="noopener noreferrer" class="link-underline">{{ t('press.readArticle') }} <span aria-hidden="true">↗</span></a>
              <a v-if="item.document_url" :href="item.document_url" target="_blank" rel="noopener noreferrer" class="link-underline">{{ t('press.downloadPdf') }} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div class="hidden flex-col items-end gap-1 text-sm md:flex">
            <a
              v-if="item.url"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="link-underline whitespace-nowrap"
              @focus="active = item"
              @blur="active = null"
            >
              {{ t('press.readArticle') }} <span aria-hidden="true">↗</span>
            </a>
            <a v-if="item.document_url" :href="item.document_url" target="_blank" rel="noopener noreferrer" class="link-underline">
              {{ t('press.downloadPdf') }} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </li>
      </ul>

      <HoverPreview :media="active?.image ?? null" />
    </div>

    <p v-if="loading" class="px-page pt-12 text-sm text-grey-medium" aria-live="polite">{{ t('common.loading') }}</p>
    <div v-else-if="page < lastPage" class="flex px-page pt-12">
      <button type="button" class="btn-outline" @click="load(page + 1)">{{ t('common.loadMore') }}</button>
    </div>
  </div>
</template>
