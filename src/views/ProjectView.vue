<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import WorkIndex from '@/components/WorkIndex.vue'
import AppImage from '@/components/ui/AppImage.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ImageLightbox from '@/components/ui/ImageLightbox.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { ApiError, apiGet } from '@/lib/api'
import { paragraphs } from '@/lib/format'
import { aspectRatioOf, captionOf, orientationOf } from '@/lib/media'
import type { Media, ProjectResponse } from '@/types/api'
import NotFoundView from '@/views/NotFoundView.vue'

const { t, locale } = useI18n()
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error, loading, reload } = useAsyncData(() => apiGet<ProjectResponse>(`/projects/${slug.value}`), [slug])

const project = computed(() => data.value?.data ?? null)
const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)
const lightboxIndex = ref<number | null>(null)

/** Cover first, then the gallery: the order of the figures and the lightbox. */
const allImages = computed<Media[]>(() => {
  if (!project.value) {
    return []
  }

  return [...(project.value.cover ? [project.value.cover] : []), ...project.value.gallery]
})

/** Gallery figures after the cover; portraits alternate between the left and right half. */
const figures = computed(() => {
  let portraits = 0

  return allImages.value.slice(1).map((media, position) => {
    const portrait = orientationOf(media) === 'portrait'
    const side = portrait ? (portraits++ % 2 === 0 ? 'left' : 'right') : 'full'

    return { media, index: position + 1, side }
  })
})

const currentCaption = computed(() => captionOf(lightboxIndex.value === null ? null : allImages.value[lightboxIndex.value]))

function figureNumber(index: number): string {
  return t('project.figure', { number: String(index + 1).padStart(2, '0') })
}

const facts = computed(() => {
  if (!project.value) {
    return []
  }

  return [
    { label: t('project.category'), value: `${t(`nav.${project.value.discipline}`)}, ${project.value.category.name}` },
    { label: t('project.location'), value: project.value.location },
    { label: t('project.year'), value: project.value.year?.toString() ?? null },
    { label: t('project.area'), value: project.value.area },
    { label: t('project.client'), value: project.value.client },
    { label: t('project.photography'), value: project.value.photographer },
  ].filter((fact) => fact.value)
})

const relatedTitle = computed(() => {
  const designers = project.value?.designers ?? []

  return designers.length === 1 && designers[0] ? t('project.moreBy', { name: designers[0].name }) : t('project.related')
})

useHead({
  title: () => project.value?.title ?? '',
  meta: [
    { name: 'description', content: () => project.value?.summary ?? t('meta.description') },
    { property: 'og:title', content: () => project.value?.title ?? '' },
    { property: 'og:image', content: () => project.value?.cover?.url ?? '/brand/tlp-og-default-1200x630.png' },
  ],
})
</script>

<template>
  <NotFoundView v-if="notFound" />
  <ErrorState v-else-if="error" @retry="reload" />

  <div v-else-if="loading && !project" class="flex flex-col gap-6 px-page pt-6" aria-busy="true">
    <div class="h-4 w-48 animate-pulse bg-white/10" />
    <div class="aspect-[16/9] max-h-[72svh] animate-pulse bg-white/5" />
    <div class="h-24 w-3/4 animate-pulse bg-white/10" />
  </div>

  <article v-else-if="project" class="pb-24 md:pb-32">
    <header class="px-page pt-6 pb-6">
      <nav :aria-label="t('works.eyebrow')" class="label flex flex-wrap gap-x-2">
        <RouterLink :to="{ name: 'works', params: { locale, discipline: project.discipline } }" class="link-underline">
          {{ t(`nav.${project.discipline}`) }}
        </RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="{ name: 'works', params: { locale, discipline: project.discipline, category: project.category.slug } }" class="link-underline">
          {{ project.category.name }}
        </RouterLink>
        <template v-if="project.year"><span aria-hidden="true">/</span>{{ project.year }}</template>
      </nav>
    </header>

    <figure v-if="project.cover" class="flex flex-col gap-3 px-page">
      <button type="button" class="block cursor-zoom-in" :aria-label="t('a11y.openImage', { number: 1 })" @click="lightboxIndex = 0">
        <AppImage
          :media="project.cover"
          :alt="project.title"
          eager
          sizes="(min-width: 1024px) 92vw, 100vw"
          class="max-h-[72svh] w-full"
          :style="{ aspectRatio: aspectRatioOf(project.cover, '16 / 9') }"
        />
      </button>
      <figcaption class="flex gap-3 text-sm text-grey-medium">
        <span class="shrink-0">{{ figureNumber(0) }}</span><span class="max-w-3xl text-grey-light">{{ captionOf(project.cover) ?? [project.title, project.location].filter(Boolean).join(', ') }}</span>
      </figcaption>
    </figure>

    <!-- The title sits below the cover image. -->
    <div class="flex flex-col gap-8 px-page pt-12 md:gap-10 md:pt-16">
      <h1 class="text-[clamp(2.5rem,11vw,3.5rem)] leading-none font-normal text-balance break-words hyphens-auto md:text-display">{{ project.title }}</h1>
      <p v-if="project.summary" class="max-w-4xl text-lead text-grey-medium">{{ project.summary }}</p>
    </div>

    <!-- Facts and text -->
    <section class="grid grid-cols-12 gap-x-unit gap-y-12 px-page pt-16 md:pt-24">
      <dl class="col-span-12 flex flex-col md:col-span-4 xl:col-span-3">
        <div v-if="project.designers.length" class="border-t border-grey-dark py-3">
          <dt class="label">{{ t('project.designers') }}</dt>
          <dd v-for="designer in project.designers" :key="designer.id" class="mt-1">
            <RouterLink :to="{ name: 'designer', params: { locale, slug: designer.slug } }" class="link-underline">{{ designer.name }}</RouterLink>
          </dd>
        </div>
        <div v-for="fact in facts" :key="fact.label" class="border-t border-grey-dark py-3">
          <dt class="label">{{ fact.label }}</dt>
          <dd class="mt-1">{{ fact.value }}</dd>
        </div>
      </dl>

      <div v-if="project.description" class="prose-body col-span-12 md:col-span-8 md:col-start-5 md:text-xl xl:col-span-7 xl:col-start-6">
        <p v-for="(paragraph, position) in paragraphs(project.description)" :key="position">{{ paragraph }}</p>
      </div>
    </section>

    <!-- Figures -->
    <section v-if="figures.length" class="flex flex-col gap-14 px-page pt-16 md:gap-24 md:pt-28">
      <figure
        v-for="figure in figures"
        :key="figure.media.id"
        v-reveal
        class="flex flex-col gap-3"
        :class="{ 'md:w-[calc(50%-var(--tlp-unit)/2)]': figure.side !== 'full', 'md:self-end': figure.side === 'right' }"
      >
        <button type="button" class="block cursor-zoom-in" :aria-label="t('a11y.openImage', { number: figure.index + 1 })" @click="lightboxIndex = figure.index">
          <AppImage
            :media="figure.media"
            :alt="project.title"
            :sizes="figure.side === 'full' ? '(min-width: 1024px) 92vw, 100vw' : '(min-width: 768px) 46vw, 100vw'"
            :style="{ aspectRatio: aspectRatioOf(figure.media) }"
          />
        </button>
        <figcaption class="flex gap-3 text-sm text-grey-medium">
          <span class="shrink-0">{{ figureNumber(figure.index) }}</span><span v-if="captionOf(figure.media)" class="max-w-3xl text-grey-light">{{ captionOf(figure.media) }}</span>
        </figcaption>
      </figure>
    </section>

    <!-- Previous / next -->
    <nav v-if="data?.previous || data?.next" :aria-label="t('works.eyebrow')" class="mt-20 grid grid-cols-1 border-y border-grey-dark md:mt-32 md:grid-cols-2">
      <RouterLink
        v-if="data?.previous"
        :to="{ name: 'project', params: { locale, slug: data.previous.slug } }"
        class="group flex flex-col gap-3 px-page py-8 transition-colors hover:bg-white hover:text-black md:py-12"
      >
        <span class="text-sm text-grey-medium group-hover:text-grey-dark">← {{ t('project.previous') }}</span>
        <span class="text-h1 leading-tight">{{ data.previous.title }}</span>
      </RouterLink>
      <span v-else class="hidden md:block" />
      <RouterLink
        v-if="data?.next"
        :to="{ name: 'project', params: { locale, slug: data.next.slug } }"
        class="group flex flex-col gap-3 border-grey-dark px-page py-8 text-right transition-colors hover:bg-white hover:text-black max-md:border-t md:border-l md:py-12"
      >
        <span class="text-sm text-grey-medium group-hover:text-grey-dark">{{ t('project.next') }} →</span>
        <span class="text-h1 leading-tight">{{ data.next.title }}</span>
      </RouterLink>
    </nav>

    <section v-if="data?.related.length" class="flex flex-col gap-6 px-page pt-20 md:pt-28">
      <SectionHeading :title="relatedTitle" />
      <WorkIndex :projects="data.related" :show-header="false" />
    </section>

    <ImageLightbox v-model="lightboxIndex" :images="allImages" :title="project.title">
      <template #caption>
        <p v-if="currentCaption" class="max-w-3xl">{{ currentCaption }}</p>
      </template>
    </ImageLightbox>
  </article>
</template>
