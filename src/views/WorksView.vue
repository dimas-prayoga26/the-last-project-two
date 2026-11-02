<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import ProjectGrid from '@/components/ProjectGrid.vue'
import WorkIndex from '@/components/WorkIndex.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import ViewToggle from '@/components/ui/ViewToggle.vue'
import { chapterNumber } from '@/composables/useFolio'
import { useViewMode } from '@/composables/useViewMode'
import { apiGet } from '@/lib/api'
import { useSiteStore } from '@/stores/site'
import type { Discipline, Paginated, ProjectSummary } from '@/types/api'
import NotFoundView from '@/views/NotFoundView.vue'

const PER_PAGE = 24

const { t, locale } = useI18n()
const route = useRoute()
const site = useSiteStore()

const discipline = computed(() => route.params.discipline as Discipline)
const categorySlug = computed(() => (typeof route.params.category === 'string' ? route.params.category : null))
const categories = computed(() => site.categoriesFor(discipline.value))
const category = computed(() => categories.value.find((item) => item.slug === categorySlug.value) ?? null)
const unknownCategory = computed(() => categorySlug.value !== null && categories.value.length > 0 && category.value === null)

/** Grid by default; the visitor's choice is remembered. */
const viewMode = useViewMode('tlp-works-view', 'grid')

const projects = ref<ProjectSummary[]>([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const loading = ref(true)
const failed = ref(false)
let latestRequest = 0

async function load(targetPage: number): Promise<void> {
  const request = ++latestRequest
  loading.value = true
  failed.value = false

  try {
    const response = await apiGet<Paginated<ProjectSummary>>('/projects', {
      discipline: discipline.value,
      category: categorySlug.value,
      page: targetPage,
      per_page: PER_PAGE,
    })

    if (request !== latestRequest) {
      return
    }

    projects.value = targetPage === 1 ? response.data : [...projects.value, ...response.data]
    total.value = response.meta.total
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page
  } catch {
    if (request === latestRequest) {
      failed.value = true
    }
  } finally {
    if (request === latestRequest) {
      loading.value = false
    }
  }
}

watch([discipline, categorySlug, locale], () => load(1), { immediate: true })

const title = computed(() => t(`nav.${discipline.value}`))

useHead({
  title: () => (category.value ? `${category.value.name} — ${title.value}` : title.value),
})
</script>

<template>
  <NotFoundView v-if="unknownCategory" />
  <div v-else class="pb-24 md:pb-32">
    <PageHeader :eyebrow="t('folio.chapter', { number: chapterNumber(discipline) })" :title="title" />

    <div v-if="categories.length" class="sticky top-bar z-20 border-b border-grey-dark bg-black px-page lg:top-0">
      <nav :aria-label="title" class="no-scrollbar -mb-px flex min-w-0 gap-6 overflow-x-auto text-sm">
        <RouterLink
          :to="{ name: 'works', params: { locale, discipline } }"
          class="shrink-0 border-b py-4 transition-colors"
          :class="categorySlug === null ? 'border-white text-white' : 'border-transparent text-grey-medium hover:text-white'"
          :aria-current="categorySlug === null ? 'page' : undefined"
        >
          {{ t('common.all') }}
        </RouterLink>
        <RouterLink
          v-for="item in categories"
          :key="item.id"
          :to="{ name: 'works', params: { locale, discipline, category: item.slug } }"
          class="shrink-0 border-b py-4 transition-colors"
          :class="item.slug === categorySlug ? 'border-white text-white' : 'border-transparent text-grey-medium hover:text-white'"
        >
          {{ item.name }}
        </RouterLink>
      </nav>
    </div>

    <div class="flex flex-col gap-8 px-page pt-6 md:gap-10 md:pt-8">
      <div class="flex items-center justify-between gap-unit">
        <p class="text-sm text-grey-medium" aria-live="polite">
          {{ category ? `${category.name} — ` : '' }}{{ loading && !total ? '' : t('common.works', total) }}
        </p>
        <ViewToggle v-model="viewMode" />
      </div>

      <ErrorState v-if="failed && projects.length === 0" @retry="load(1)" />
      <template v-else>
        <WorkIndex v-if="viewMode === 'index'" :projects="projects" :loading="loading" :placeholders="projects.length ? 3 : 8" />
        <ProjectGrid v-else :projects="projects" :loading="loading" :placeholders="projects.length ? 4 : 8" />
        <p v-if="!loading && projects.length === 0" class="text-grey-medium">{{ t('works.empty') }}</p>
        <div v-if="page < lastPage" class="flex">
          <button type="button" class="btn-outline" :disabled="loading" @click="load(page + 1)">
            {{ loading ? t('common.loading') : t('common.loadMore') }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
