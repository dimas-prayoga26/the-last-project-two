import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('useTheme', () => {
  beforeEach(() => {
    vi.resetModules()
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('is dark until the visitor switches, then remembers the choice', async () => {
    const { useTheme } = await import('@/composables/useTheme')
    const { theme, toggleTheme } = useTheme()

    expect(theme.value).toBe('dark')

    toggleTheme()

    expect(theme.value).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('tlp-theme')).toBe('light')

    toggleTheme()

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('tlp-theme')).toBe('dark')
  })

  it('starts with the theme index.html already applied', async () => {
    document.documentElement.dataset.theme = 'light'

    const { useTheme } = await import('@/composables/useTheme')

    expect(useTheme().theme.value).toBe('light')
  })
})
