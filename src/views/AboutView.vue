<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { chapterNumber } from '@/composables/useFolio'
import { apiGet } from '@/lib/api'
import { paragraphs } from '@/lib/format'
import { useSiteStore } from '@/stores/site'
import type { DesignerSummary, Paginated, ProjectSummary, Resource } from '@/types/api'

const { t, locale } = useI18n()
const site = useSiteStore()

const designers = useAsyncData(() => apiGet<Resource<DesignerSummary[]>>('/designers'))
const projects = useAsyncData(() => apiGet<Paginated<ProjectSummary>>('/projects', { per_page: 1 }))

const studio = computed(() => site.studio)
const body = computed(() => paragraphs(studio.value?.about.body))

const facts = computed(() => [
  { label: t('about.designers'), value: designers.data.value?.data.length ?? null },
  { label: t('about.works'), value: projects.data.value?.meta.total ?? null },
  { label: t('about.disciplines'), value: site.navigation.length || null },
])

useHead({
  title: () => t('about.title'),
  meta: [{ name: 'description', content: () => studio.value?.intro ?? t('meta.description') }],
})
</script>

<template>
  <div class="pb-24 md:pb-32">
    <PageHeader :eyebrow="`${t('folio.chapter', { number: chapterNumber('studio') })} — ${t('nav.studio')}`" :title="t('about.title')" />

    <!-- The deck's About page: a bold lead-in, then the text at 50 %. -->
    <section class="px-page pt-12 md:pt-20">
      <p class="max-w-[38ch] text-lead">
        <span class="font-bold">{{ studio?.about.heading ?? t('home.leadIn') }}</span>
        {{ ' ' }}<span v-if="body[0]" class="text-grey-medium">{{ body[0] }}</span>
      </p>
    </section>

    <figure v-if="studio?.about.image" class="flex flex-col gap-3 px-page pt-16 md:pt-24">
      <AppImage :media="studio.about.image" alt="The Latest Project" eager sizes="(min-width: 1024px) 92vw, 100vw" class="aspect-[4/5] sm:aspect-[16/9]" />
      <figcaption class="text-sm text-grey-medium">{{ t('home.figure', { number: '01' }) }} — The Latest Project</figcaption>
    </figure>

    <section v-if="body.length > 1" class="grid grid-cols-12 gap-x-unit px-page pt-16 md:pt-24">
      <div class="prose-body col-span-12 md:col-span-8 md:col-start-5 lg:columns-2 lg:gap-unit lg:[&>p]:break-inside-avoid">
        <p v-for="(paragraph, position) in body.slice(1)" :key="position">{{ paragraph }}</p>
      </div>
    </section>

    <section class="flex flex-col gap-10 px-page pt-20 md:pt-32">
      <SectionHeading :title="t('about.inNumbers')" />
      <dl class="grid grid-cols-1 sm:grid-cols-3">
        <div v-for="fact in facts" :key="fact.label" class="flex flex-col gap-3 border-b border-grey-dark py-6 sm:border-r sm:border-b-0 sm:px-unit sm:first:pl-0 sm:last:border-r-0">
          <dt class="label">{{ fact.label }}</dt>
          <dd class="text-[clamp(4rem,12vw,11.25rem)] leading-none tabular-nums">{{ fact.value ?? '–' }}</dd>
        </div>
      </dl>
      <div class="flex flex-wrap gap-4">
        <RouterLink :to="{ name: 'designers', params: { locale } }" class="btn-primary">
          {{ t('about.meetDesigners') }} <span aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink :to="{ name: 'join', params: { locale } }" class="btn-outline">{{ t('nav.join') }}</RouterLink>
      </div>
    </section>
  </div>
</template>
