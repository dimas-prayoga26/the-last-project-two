import { computed, ref, type ComputedRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import type { Discipline } from '@/types/api'

/** The site's chapters, numbered like the brand guidelines deck. */
export const CHAPTERS = ['architecture', 'interior', 'design', 'designers', 'press', 'studio'] as const

export type ChapterKey = (typeof CHAPTERS)[number]

const STUDIO_ROUTES = ['about', 'contact', 'follow', 'join']

/** The discipline of the work on screen; the project page sets it once the work has loaded. */
const projectDiscipline = ref<Discipline | null>(null)

export function setProjectDiscipline(discipline: Discipline | null): void {
  projectDiscipline.value = discipline
}

/** "01" for Architecture … "06" for Studio, "00" for the index (home). */
export function chapterNumber(key: ChapterKey | null): string {
  return String(key === null ? 0 : CHAPTERS.indexOf(key) + 1).padStart(2, '0')
}

export interface Folio {
  number: string
  label: string
}

/**
 * The running folio in the corner of every page ("Chapter 02 — Interior"), derived from the route.
 */
export function useFolio(): ComputedRef<Folio | null> {
  const { t } = useI18n()
  const route = useRoute()

  const chapter = computed((): ChapterKey | 'index' | null => {
    switch (route.name) {
      case 'home':
        return 'index'
      case 'works':
        return route.params.discipline as Discipline
      case 'project':
        return projectDiscipline.value
      case 'designers':
      case 'designer':
        return 'designers'
      case 'press':
        return 'press'
      default:
        return STUDIO_ROUTES.includes(String(route.name)) ? 'studio' : null
    }
  })

  return computed(() => {
    if (chapter.value === null) {
      return null
    }

    if (chapter.value === 'index') {
      return { number: chapterNumber(null), label: t('nav.index') }
    }

    return { number: chapterNumber(chapter.value), label: t(`nav.${chapter.value}`) }
  })
}
