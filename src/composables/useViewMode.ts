import { ref, watch, type Ref } from 'vue'

export type ViewMode = 'index' | 'grid'

/**
 * Index or grid, remembered per listing when browser storage is available.
 */
export function useViewMode(storageKey: string, fallback: ViewMode = 'grid'): Ref<ViewMode> {
  const mode = ref<ViewMode>(read())

  function read(): ViewMode {
    try {
      const stored = window.localStorage.getItem(storageKey)

      return stored === 'index' || stored === 'grid' ? stored : fallback
    } catch {
      return fallback
    }
  }

  watch(mode, (value) => {
    try {
      window.localStorage.setItem(storageKey, value)
    } catch {
      // Private mode or blocked storage: the choice simply is not remembered.
    }
  })

  return mode
}
