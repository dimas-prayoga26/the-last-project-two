<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import ChapterDivider from '@/components/ChapterDivider.vue'
import DesignerCard from '@/components/DesignerCard.vue'
import FeaturedFigure from '@/components/FeaturedFigure.vue'
import FeaturedWorks from '@/components/FeaturedWorks.vue'
import WorkIndex from '@/components/WorkIndex.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { chapterNumber } from '@/composables/useFolio'
import { apiGet } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { useSiteStore } from '@/stores/site'
import type { DesignerSummary, Discipline, Paginated, PressItem, ProjectSummary, Resource } from '@/types/api'

/** Each chapter opens with three image cards, then lists the next works as index rows. */
const CARDS_PER_CHAPTER = 3
const WORKS_PER_CHAPTER = 8
const DESIGNERS_ON_HOME = 8

const { t, locale } = useI18n()
const site = useSiteStore()

const featured = useAsyncData(() => apiGet<Paginated<ProjectSummary>>('/projects', { featured: true, per_page: 6 }))
const designers = useAsyncData(() => apiGet<Resource<DesignerSummary[]>>('/designers'))
const press = useAsyncData(() => apiGet<Paginated<PressItem>>('/press', { per_page: 4 }))

/** One chapter per discipline: a divider page, image cards, then an index of the next works. */
const chapters = (['architecture', 'interior', 'design'] as Discipline[]).map((discipline) => {
  const response = useAsyncData(() => apiGet<Paginated<ProjectSummary>>('/projects', { discipline, per_page: WORKS_PER_CHAPTER }))
  const works = computed(() => response.data.value?.data ?? [])

  return {
    discipline,
    cards: computed(() => works.value.slice(0, CARDS_PER_CHAPTER)),
    rows: computed(() => works.value.slice(CARDS_PER_CHAPTER)),
    total: computed(() => response.data.value?.meta.total ?? 0),
    loading: response.loading,
  }
})

useHead({ title: '' })
</script>

<template>
  <div>
    <!-- Cover -->
    <section class="flex flex-col gap-8 px-page pt-6 pb-12 md:gap-12 md:pb-16">
      <div class="flex items-baseline justify-between gap-unit text-sm font-light text-grey-medium">
        <p>{{ t('folio.chapter', { number: chapterNumber(null) }) }} — {{ t('nav.index') }}</p>
        <p class="hidden sm:block">{{ t('home.disciplines') }}</p>
      </div>

      <!-- The featured works open the page; the title sits below them. -->
      <FeaturedFigure v-if="featured.data.value?.data.length" :projects="featured.data.value.data" />
      <div v-else-if="featured.loading.value" class="aspect-[4/5] animate-pulse bg-white/5 sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[68svh]" />

      <div>
        <h1 v-fit-text class="w-max leading-[0.9] font-normal whitespace-nowrap">
          <span class="block md:inline">The Latest</span>
          <span class="block md:inline"> Project</span>
        </h1>
      </div>

      <p class="max-w-[34ch] text-[clamp(1.75rem,6vw,3rem)] leading-[1.15]">
        <span class="font-bold">{{ t('home.leadIn') }}</span>
        {{ ' ' }}<span class="text-grey-medium">{{ site.studio?.about.heading ?? t('meta.description') }}</span>
      </p>
    </section>

    <!-- Chapters 01–03 -->
    <section v-for="chapter in chapters" :key="chapter.discipline" class="pb-16 md:pb-24">
      <ChapterDivider
        :number="chapterNumber(chapter.discipline)"
        :title="t(`nav.${chapter.discipline}`)"
        :meta="
          [t('common.works', chapter.total.value), site.categoriesFor(chapter.discipline).map((category) => category.name).join(', ')]
            .filter(Boolean)
            .join(' — ')
        "
        :link="{ name: 'works', params: { locale, discipline: chapter.discipline } }"
        :link-label="t('works.allIn', { discipline: t(`nav.${chapter.discipline}`) })"
      />
      <div class="flex flex-col gap-12 px-page md:gap-16">
        <FeaturedWorks :projects="chapter.cards.value" :loading="chapter.loading.value" />
        <WorkIndex v-if="chapter.rows.value.length" :projects="chapter.rows.value" :start-at="CARDS_PER_CHAPTER + 1" />
      </div>
    </section>

    <!-- Chapter 04: the designers as portraits -->
    <section v-if="designers.data.value?.data.length" class="pb-16 md:pb-24">
      <ChapterDivider
        :number="chapterNumber('designers')"
        :title="t('home.meetDesigners')"
        :meta="t('home.designersIntro')"
        :link="{ name: 'designers', params: { locale } }"
        :link-label="t('home.allDesigners')"
      />
      <div class="grid grid-cols-2 gap-x-unit gap-y-10 px-page md:grid-cols-4">
        <DesignerCard v-for="designer in designers.data.value.data.slice(0, DESIGNERS_ON_HOME)" :key="designer.id" v-reveal :designer="designer" />
      </div>
    </section>

    <!-- Chapter 05: press -->
    <section v-if="press.data.value?.data.length" class="px-page pb-16 md:pb-24">
      <SectionHeading :number="chapterNumber('press')" :title="t('home.press')">
        <RouterLink :to="{ name: 'press', params: { locale } }" class="link-underline text-sm">{{ t('home.allPress') }} <span aria-hidden="true">→</span></RouterLink>
      </SectionHeading>
      <ul class="mt-6 border-t border-grey-dark">
        <li v-for="item in press.data.value.data" :key="item.id" class="border-b border-grey-dark">
          <component
            :is="item.url ? 'a' : 'div'"
            :href="item.url ?? undefined"
            :target="item.url ? '_blank' : undefined"
            :rel="item.url ? 'noopener noreferrer' : undefined"
            class="group grid grid-cols-1 gap-x-unit gap-y-1 py-4 md:grid-cols-[12rem_14rem_minmax(0,1fr)_auto] md:items-baseline md:py-5"
          >
            <span class="text-sm text-grey-medium tabular-nums">{{ formatDate(item.published_on, locale) }}</span>
            <span class="text-sm text-grey-light">{{ item.publication }}</span>
            <span class="text-xl leading-snug transition-transform duration-300 md:group-hover:translate-x-2">{{ item.title }}</span>
            <span v-if="item.url" aria-hidden="true" class="hidden text-grey-medium md:block">↗</span>
          </component>
        </li>
      </ul>
    </section>

    <!-- Join -->
    <section class="border-t border-grey-dark px-page py-16 md:py-24">
      <RouterLink :to="{ name: 'join', params: { locale } }" class="group flex flex-col gap-8 md:gap-10">
        <span class="label">{{ t('folio.chapter', { number: chapterNumber('studio') }) }} — {{ t('studio.join') }}</span>
        <span class="flex items-end justify-between gap-unit">
          <span class="max-w-[12ch] text-[clamp(2.75rem,10vw,3.5rem)] leading-none md:text-display">{{ t('home.joinTitle') }}</span>
          <span aria-hidden="true" class="text-[clamp(2.75rem,10vw,3.5rem)] leading-none transition-transform duration-500 group-hover:translate-x-3 md:text-display">→</span>
        </span>
        <span class="max-w-2xl text-lg text-grey-medium">{{ t('home.joinText') }}</span>
        <span class="btn-primary self-start">{{ t('home.joinCta') }}</span>
      </RouterLink>
    </section>
  </div>
</template>
