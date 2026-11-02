import { computed, type ComputedRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, type RouteLocationRaw } from 'vue-router'

import { chapterNumber, type ChapterKey } from '@/composables/useFolio'
import { useSiteStore } from '@/stores/site'
import type { Discipline } from '@/types/api'

export interface MenuChild {
  key: string
  label: string
  to: RouteLocationRaw
}

export interface MenuItem {
  key: ChapterKey
  /** "01" to "06": the chapter number shown before the label, like a contents page. */
  number: string
  label: string
  to: RouteLocationRaw
  children: MenuChild[]
  active: boolean
}

const DISCIPLINES: Discipline[] = ['architecture', 'interior', 'design']
export const STUDIO_PAGES = ['about', 'contact', 'follow', 'join'] as const

/**
 * The menu as a contents page: 01 Architecture, 02 Interior, 03 Design, 04 Designers, 05 Press, 06 Studio.
 */
export function useMainMenu(): ComputedRef<MenuItem[]> {
  const { t, locale } = useI18n()
  const route = useRoute()
  const site = useSiteStore()

  return computed(() => {
    const disciplineItems = DISCIPLINES.map(
      (discipline): MenuItem => ({
        key: discipline,
        number: chapterNumber(discipline),
        label: t(`nav.${discipline}`),
        to: { name: 'works', params: { locale: locale.value, discipline } },
        active: route.name === 'works' && route.params.discipline === discipline,
        children: site.categoriesFor(discipline).map((category) => ({
          key: category.slug,
          label: category.name,
          to: { name: 'works', params: { locale: locale.value, discipline, category: category.slug } },
        })),
      }),
    )

    return [
      ...disciplineItems,
      {
        key: 'designers',
        number: chapterNumber('designers'),
        label: t('nav.designers'),
        to: { name: 'designers', params: { locale: locale.value } },
        active: route.name === 'designers' || route.name === 'designer',
        children: [],
      },
      {
        key: 'press',
        number: chapterNumber('press'),
        label: t('nav.press'),
        to: { name: 'press', params: { locale: locale.value } },
        active: route.name === 'press',
        children: [],
      },
      {
        key: 'studio',
        number: chapterNumber('studio'),
        label: t('nav.studio'),
        to: { name: 'about', params: { locale: locale.value } },
        active: (STUDIO_PAGES as readonly unknown[]).includes(route.name),
        children: STUDIO_PAGES.map((page) => ({
          key: page,
          label: t(`studio.${page}`),
          to: { name: page, params: { locale: locale.value } },
        })),
      },
    ]
  })
}
