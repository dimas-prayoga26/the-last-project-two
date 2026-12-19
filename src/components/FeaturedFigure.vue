<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import AppImage from '@/components/ui/AppImage.vue'
import type { ProjectSummary } from '@/types/api'

const props = defineProps<{ projects: ProjectSummary[] }>()

const INTERVAL_MS = 6000

const { t, locale } = useI18n()
const active = ref(0)
let autoplay = true
let held = false
let timer: number | undefined

const current = computed(() => props.projects[active.value] ?? null)

function show(index: number): void {
  active.value = (index + props.projects.length) % props.projects.length
  restart()
}

function restart(): void {
  window.clearTimeout(timer)

  if (autoplay && !held && props.projects.length > 1) {
    timer = window.setTimeout(() => show(active.value + 1), INTERVAL_MS)
  }
}

/** Holds the slideshow while the visitor points at it or tabs through it. */
function hold(value: boolean): void {
  held = value
  restart()
}

watch(
  () => props.projects,
  () => show(0),
)

onMounted(() => {
  autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  restart()
})

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <!-- Featured works as a numbered plate that crossfades, captioned like a figure in the deck. -->
  <figure
    v-if="current"
    aria-roledescription="carousel"
    :aria-label="t('home.featured')"
    class="flex flex-col gap-4"
    @mouseenter="hold(true)"
    @mouseleave="hold(false)"
    @focusin="hold(true)"
    @focusout="hold(false)"
  >
    <div class="relative aspect-[4/5] overflow-hidden bg-white/5 sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[68svh]">
      <TransitionGroup
        enter-active-class="transition-opacity duration-1000 ease-out"
        leave-active-class="transition-opacity duration-1000 ease-out"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <RouterLink
          :key="current.id"
          :to="{ name: 'project', params: { locale, slug: current.slug } }"
          class="absolute inset-0 block"
          tabindex="-1"
          aria-hidden="true"
        >
          <AppImage :media="current.cover" :alt="current.title" mobile-variant="portrait" eager sizes="(min-width: 1024px) 92vw, 100vw" class="size-full" />
        </RouterLink>
      </TransitionGroup>
    </div>

    <figcaption class="flex flex-wrap items-baseline justify-between gap-x-unit gap-y-2 text-sm">
      <Transition
        mode="out-in"
        enter-active-class="transition-opacity duration-500"
        leave-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <p :key="current.id" class="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <span class="text-grey-medium">{{ t('home.figure', { number: String(active + 1).padStart(2, '0') }) }}</span>
          <RouterLink :to="{ name: 'project', params: { locale, slug: current.slug } }" class="link-underline">{{ current.title }}</RouterLink>
          <span v-if="current.location" class="text-grey-medium">{{ current.location }}</span>
        </p>
      </Transition>
      <div v-if="projects.length > 1" class="flex items-center gap-5">
        <p class="text-grey-medium tabular-nums" aria-live="polite">
          {{ String(active + 1).padStart(2, '0') }} / {{ String(projects.length).padStart(2, '0') }}
        </p>
        <button type="button" class="link-underline" :aria-label="t('a11y.previous')" @click="show(active - 1)">←</button>
        <button type="button" class="link-underline" :aria-label="t('a11y.next')" @click="show(active + 1)">→</button>
      </div>
    </figcaption>
  </figure>
</template>
