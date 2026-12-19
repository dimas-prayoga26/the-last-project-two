<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ImageLightbox from '@/components/ui/ImageLightbox.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { apiGet } from '@/lib/api'
import { captionOf } from '@/lib/media'
import { ratioOf } from '@/lib/portfolio'
import type { Designer, Discipline, GalleryImage, Paginated } from '@/types/api'

const props = defineProps<{ designer: Designer }>()

/** Number of images across all works, reported once the unfiltered gallery has loaded. */
const total = defineModel<number | null>('total', { default: null })

const PER_PAGE = 24

const { t, locale } = useI18n()

const discipline = ref<Discipline | null>(null)
const work = ref<string | null>(null)

const images = shallowRef<GalleryImage[]>([])
const shownTotal = ref(0)
const page = ref(1)
const lastPage = ref(1)
const loading = ref(true)
const failed = ref(false)
const lightboxIndex = ref<number | null>(null)
let latestRequest = 0

/** The work filter lists the works of the chosen discipline only. */
const workOptions = computed(() =>
  props.designer.projects.filter((project) => discipline.value === null || project.discipline === discipline.value),
)

function chooseDiscipline(value: Discipline | null): void {
  discipline.value = value
  work.value = null
}

async function load(targetPage: number): Promise<void> {
  const request = ++latestRequest
  loading.value = true
  failed.value = false

  try {
    const response = await apiGet<Paginated<GalleryImage>>(`/designers/${props.designer.slug}/gallery`, {
      discipline: discipline.value,
      work: work.value,
      page: targetPage,
      per_page: PER_PAGE,
    })

    if (request !== latestRequest) {
      return
    }

    images.value = targetPage === 1 ? response.data : [...images.value, ...response.data]
    shownTotal.value = response.meta.total
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page

    if (discipline.value === null && work.value === null) {
      total.value = response.meta.total
    }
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

watch([() => props.designer.slug, discipline, work, locale], () => load(1), { immediate: true })

/** The lightbox stepped past the last loaded image: load the next page and show its first image. */
async function showNextPage(): Promise<void> {
  if (loading.value) {
    return
  }

  const firstNew = images.value.length

  await load(page.value + 1)

  if (images.value.length > firstNew) {
    lightboxIndex.value = firstNew
  }
}

const current = computed(() => (lightboxIndex.value === null ? null : (images.value[lightboxIndex.value] ?? null)))
</script>

<template>
  <section class="flex flex-col gap-8">
    <SectionHeading :title="t('designers.gallery')">
      <span class="text-sm text-grey-medium" aria-live="polite">{{ loading && !images.length ? '' : t('designers.imageCount', shownTotal) }}</span>
    </SectionHeading>

    <div class="flex flex-wrap items-end justify-between gap-x-unit gap-y-5">
      <p class="max-w-xl text-grey-medium">{{ t('designers.galleryIntro', { name: designer.name }) }}</p>

      <div role="group" :aria-label="t('designers.galleryFilters')" class="flex flex-wrap items-center gap-x-6 gap-y-4 text-sm">
        <div v-if="designer.disciplines.length > 1" class="flex flex-wrap gap-2">
          <button
            v-for="option in [null, ...designer.disciplines]"
            :key="option ?? 'all'"
            type="button"
            class="border px-3 py-1.5 transition-colors"
            :class="discipline === option ? 'border-white bg-white text-black' : 'border-grey-dark text-grey-light hover:border-white hover:text-white'"
            :aria-pressed="discipline === option"
            @click="chooseDiscipline(option)"
          >
            {{ option ? t(`nav.${option}`) : t('common.all') }}
          </button>
        </div>

        <label v-if="workOptions.length > 1" class="flex items-center gap-3">
          <span class="text-grey-medium">{{ t('designers.work') }}</span>
          <select v-model="work" class="field-input w-auto max-w-[16rem] py-1.5 text-sm">
            <option :value="null">{{ t('designers.allWorks') }}</option>
            <option v-for="project in workOptions" :key="project.id" :value="project.slug">{{ project.title }}</option>
          </select>
        </label>
      </div>
    </div>

    <ErrorState v-if="failed && !images.length" @retry="load(1)" />
    <p v-else-if="!loading && !images.length" class="text-grey-medium">{{ t('designers.galleryEmpty') }}</p>

    <ul v-else class="justified">
      <li v-for="(image, position) in images" :key="`${image.work.id}-${image.id}`" class="justified-item" :style="{ '--ratio': ratioOf(image) }">
        <button
          type="button"
          class="group relative block size-full cursor-zoom-in overflow-hidden"
          :aria-label="`${t('a11y.openImage', { number: position + 1 })}: ${image.work.title}`"
          @click="lightboxIndex = position"
        >
          <AppImage
            :media="image"
            :alt="image.work.title"
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 40vw, 60vw"
            class="size-full [&_img]:duration-1000 [&_img]:group-hover:scale-[1.03]"
          />
          <span
            class="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pt-8 pb-2.5 text-left text-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {{ image.work.title }}<template v-if="image.work.year"><span class="text-grey-light">, {{ image.work.year }}</span></template>
          </span>
        </button>
      </li>
      <template v-if="loading">
        <li v-for="index in 6" :key="`placeholder-${index}`" class="justified-item animate-pulse bg-white/5" :style="{ '--ratio': index % 2 ? 1.5 : 0.8 }" aria-hidden="true" />
      </template>
    </ul>

    <div v-if="page < lastPage && images.length" class="flex">
      <button type="button" class="btn-outline" :disabled="loading" @click="load(page + 1)">
        {{ loading ? t('common.loading') : t('common.loadMore') }}
      </button>
    </div>

    <ImageLightbox v-model="lightboxIndex" :images="images" :total="shownTotal" :title="designer.name" @more="showNextPage">
      <template #caption>
        <template v-if="current">
          <p v-if="captionOf(current)" class="w-full max-w-3xl">{{ captionOf(current) }}</p>
          <p>
            {{ current.work.title }}<template v-if="current.work.year"> — {{ current.work.year }}</template>
            <span class="ml-3 text-grey-medium">{{ t(`nav.${current.work.discipline}`) }}, {{ current.work.category.name }}</span>
          </p>
          <RouterLink :to="{ name: 'project', params: { locale, slug: current.work.slug } }" class="link-underline">
            {{ t('designers.viewWork') }} <span aria-hidden="true">→</span>
          </RouterLink>
        </template>
      </template>
    </ImageLightbox>
  </section>
</template>
