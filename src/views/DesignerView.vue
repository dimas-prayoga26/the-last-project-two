<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import DesignerCard from '@/components/DesignerCard.vue'
import DesignerGallery from '@/components/DesignerGallery.vue'
import FeaturedWorks from '@/components/FeaturedWorks.vue'
import ProjectGrid from '@/components/ProjectGrid.vue'
import SocialLinks from '@/components/SocialLinks.vue'
import WorkIndex from '@/components/WorkIndex.vue'
import AppImage from '@/components/ui/AppImage.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ViewToggle from '@/components/ui/ViewToggle.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { chapterNumber } from '@/composables/useFolio'
import { useViewMode } from '@/composables/useViewMode'
import { ApiError, apiGet } from '@/lib/api'
import { paragraphs } from '@/lib/format'
import { signatureWorks } from '@/lib/portfolio'
import type { Designer, DesignerSummary, Resource } from '@/types/api'
import NotFoundView from '@/views/NotFoundView.vue'

const MORE_DESIGNERS = 4

const { t, locale } = useI18n()
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error, loading, reload } = useAsyncData(() => apiGet<Resource<Designer>>(`/designers/${slug.value}`), [slug])
const everyone = useAsyncData(() => apiGet<Resource<DesignerSummary[]>>('/designers'))

const designer = computed(() => data.value?.data ?? null)
const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)

/** The first paragraph of the bio opens as a lead, the rest follows as body text. */
const bio = computed(() => paragraphs(designer.value?.bio))
const signature = computed(() => signatureWorks(designer.value?.projects ?? []))
const imageTotal = ref<number | null>(null)
const worksView = useViewMode('tlp-designer-works-view', 'grid')

/** The designers after this one in the list, wrapping around, so every page suggests different people. */
const moreDesigners = computed(() => {
  const list = everyone.data.value?.data ?? []
  const position = list.findIndex((item) => item.slug === slug.value)

  return [...list.slice(position + 1), ...list.slice(0, Math.max(position, 0))].filter((item) => item.slug !== slug.value).slice(0, MORE_DESIGNERS)
})

const collaborateLink = computed(() => ({
  name: 'contact',
  params: { locale: locale.value },
  query: { subject: t('designers.collaborateSubject', { name: designer.value?.name ?? '' }) },
}))

useHead({
  title: () => designer.value?.name ?? '',
  meta: [
    { name: 'description', content: () => designer.value?.headline ?? designer.value?.bio ?? t('designers.intro') },
    { property: 'og:image', content: () => designer.value?.photo?.url ?? '/brand/tlp-og-default-1200x630.png' },
  ],
})
</script>

<template>
  <NotFoundView v-if="notFound" />
  <ErrorState v-else-if="error" @retry="reload" />

  <div v-else-if="loading && !designer" class="grid grid-cols-12 gap-unit px-page pt-14 md:pt-24" aria-busy="true">
    <div class="col-span-12 flex flex-col justify-end gap-6 md:col-span-7">
      <div class="h-24 w-3/4 animate-pulse bg-white/10" />
      <div class="h-6 w-1/2 animate-pulse bg-white/10" />
    </div>
    <div class="col-span-12 aspect-card animate-pulse bg-white/5 md:col-span-5" />
  </div>

  <div v-else-if="designer">
    <nav :aria-label="t('designers.title')" class="label flex flex-wrap gap-x-2 px-page pt-8 md:pt-unit">
      <span>{{ t('folio.chapter', { number: chapterNumber('designers') }) }}</span>
      <span aria-hidden="true">—</span>
      <RouterLink :to="{ name: 'designers', params: { locale } }" class="link-underline">{{ t('designers.title') }}</RouterLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page" class="text-grey-light">{{ designer.name }}</span>
    </nav>

    <!-- Hero: name and headline next to a large portrait -->
    <header class="grid grid-cols-12 gap-x-unit gap-y-10 border-b border-grey-dark px-page pt-10 pb-12 md:pt-16 md:pb-16">
      <div class="col-span-12 flex flex-col justify-end gap-6 md:col-span-7 md:pb-2">
        <h1 class="text-[clamp(2.75rem,12vw,3.5rem)] leading-[0.95] font-normal text-balance md:text-display">{{ designer.name }}</h1>
        <p v-if="designer.headline" class="max-w-[26ch] text-lead text-grey-light">{{ designer.headline }}</p>
        <p class="text-sm text-grey-medium">{{ [designer.title, designer.location].filter(Boolean).join(' · ') }}</p>
      </div>
      <div class="col-span-12 sm:col-span-9 md:col-span-5">
        <AppImage :media="designer.photo" :alt="designer.name" variant="card" eager sizes="(min-width: 768px) 38vw, 100vw" class="aspect-card" />
      </div>
    </header>

    <!-- Bio and facts -->
    <section class="grid grid-cols-12 gap-x-unit gap-y-12 px-page pt-14 md:pt-20">
      <div class="col-span-12 flex flex-col gap-8 md:col-span-7">
        <p v-if="bio[0]" class="text-h2 leading-snug text-grey-light">{{ bio[0] }}</p>
        <div v-if="bio.length > 1" class="prose-body">
          <p v-for="(paragraph, position) in bio.slice(1)" :key="position">{{ paragraph }}</p>
        </div>
      </div>

      <dl class="col-span-12 flex flex-col md:col-span-4 md:col-start-9">
        <div v-if="designer.location" class="border-t border-grey-dark py-3">
          <dt class="label">{{ t('designers.location') }}</dt>
          <dd class="mt-1">{{ designer.location }}</dd>
        </div>
        <div v-if="designer.email" class="border-t border-grey-dark py-3">
          <dt class="label">{{ t('designers.email') }}</dt>
          <dd class="mt-1 break-all"><a :href="`mailto:${designer.email}`" class="link-underline">{{ designer.email }}</a></dd>
        </div>
        <div v-if="designer.socials.length" class="border-t border-grey-dark py-3">
          <dt class="label">{{ t('designers.social') }}</dt>
          <dd class="mt-1"><SocialLinks :links="designer.socials" /></dd>
        </div>
        <div v-if="designer.disciplines.length" class="border-t border-grey-dark py-3">
          <dt class="label">{{ t('designers.disciplines') }}</dt>
          <dd class="mt-1 flex flex-wrap gap-x-4">
            <RouterLink
              v-for="discipline in designer.disciplines"
              :key="discipline"
              :to="{ name: 'works', params: { locale, discipline } }"
              class="link-underline"
            >
              {{ t(`nav.${discipline}`) }}
            </RouterLink>
          </dd>
        </div>
        <div class="grid grid-cols-2 gap-x-unit border-y border-grey-dark py-3">
          <div>
            <dt class="label">{{ t('designers.works') }}</dt>
            <dd class="mt-1 text-h1 leading-none tabular-nums">{{ designer.projects.length }}</dd>
          </div>
          <div>
            <dt class="label">{{ t('designers.images') }}</dt>
            <dd class="mt-1 text-h1 leading-none tabular-nums">{{ imageTotal ?? '–' }}</dd>
          </div>
        </div>
      </dl>
    </section>

    <!-- Signature works -->
    <section v-if="signature.length" class="flex flex-col gap-8 px-page pt-20 md:pt-28">
      <SectionHeading :title="t('designers.signature')" />
      <FeaturedWorks :projects="signature" />
    </section>

    <!-- Statement -->
    <figure v-if="designer.statement" class="flex flex-col gap-6 px-page pt-20 md:pt-32">
      <blockquote class="max-w-[24ch] text-[clamp(1.75rem,4.4vw,4.25rem)] leading-[1.12]">
        <p>“{{ designer.statement }}”</p>
      </blockquote>
      <figcaption class="text-sm text-grey-medium">— {{ designer.name }}</figcaption>
    </figure>

    <!-- Gallery -->
    <div class="px-page pt-20 md:pt-32">
      <DesignerGallery v-model:total="imageTotal" :designer="designer" />
    </div>

    <!-- All works -->
    <section class="flex flex-col gap-8 px-page pt-20 md:pt-32">
      <SectionHeading :title="t('designers.allWorks')">
        <div class="flex items-center gap-6">
          <span class="text-sm text-grey-medium">{{ t('common.works', designer.projects.length) }}</span>
          <ViewToggle v-if="designer.projects.length" v-model="worksView" />
        </div>
      </SectionHeading>
      <template v-if="designer.projects.length">
        <ProjectGrid v-if="worksView === 'grid'" :projects="designer.projects" />
        <WorkIndex v-else :projects="designer.projects" />
      </template>
      <p v-else class="text-grey-medium">{{ t('designers.noWorks') }}</p>
    </section>

    <!-- Discover more designers -->
    <section v-if="moreDesigners.length" class="flex flex-col gap-8 px-page pt-20 md:pt-32">
      <SectionHeading :title="t('designers.discoverMore')">
        <RouterLink :to="{ name: 'designers', params: { locale } }" class="link-underline text-sm">
          {{ t('home.allDesigners') }} <span aria-hidden="true">→</span>
        </RouterLink>
      </SectionHeading>
      <div class="grid grid-cols-2 gap-x-unit gap-y-10 lg:grid-cols-4">
        <DesignerCard v-for="other in moreDesigners" :key="other.id" v-reveal :designer="other" />
      </div>
    </section>

    <!-- Collaborate -->
    <section class="mt-20 border-t border-grey-dark px-page py-16 md:mt-32 md:py-24">
      <RouterLink :to="collaborateLink" class="group flex flex-col gap-8">
        <span class="label">{{ t('designers.getInTouch') }}</span>
        <span class="flex items-end justify-between gap-unit">
          <span class="max-w-[14ch] text-[clamp(2.5rem,9vw,3.5rem)] leading-none md:text-display">{{ t('designers.collaborate', { name: designer.name }) }}</span>
          <span aria-hidden="true" class="text-[clamp(2.5rem,9vw,3.5rem)] leading-none transition-transform duration-500 group-hover:translate-x-3 md:text-display">→</span>
        </span>
        <span class="max-w-2xl text-lg text-grey-medium">{{ t('designers.collaborateText', { name: designer.name }) }}</span>
      </RouterLink>
    </section>
  </div>
</template>
