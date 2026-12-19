import { readonly, ref } from 'vue'

export type Theme = 'dark' | 'light'

/** Also read by the inline script in index.html, which sets the theme before the first paint. */
const STORAGE_KEY = 'tlp-theme'

const theme = ref<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value

  try {
    window.localStorage.setItem(STORAGE_KEY, theme.value)
  } catch {
    // Private mode or blocked storage: the choice simply is not remembered.
  }
}

/**
 * The colour theme of the whole site. Dark until the visitor picks light; the colours live in main.css.
 */
export function useTheme() {
  return { theme: readonly(theme), toggleTheme }
}
