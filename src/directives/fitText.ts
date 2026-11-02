import type { Directive } from 'vue'

const observers = new WeakMap<HTMLElement, ResizeObserver>()

/** Measures the text at 100 px and scales it so its widest line fills the parent. */
function fit(element: HTMLElement): void {
  const available = element.parentElement?.clientWidth ?? 0

  element.style.fontSize = '100px'
  const natural = element.scrollWidth

  if (natural > 0 && available > 0) {
    // A hair under the full width so rounding never wraps the line.
    element.style.fontSize = `${Math.floor((100 * available * 0.995) / natural)}px`
  }
}

/**
 * Sets a title to the full width of its column, like the cover title of the brand guidelines.
 * The element needs `width: max-content` and `white-space: nowrap`.
 */
export const vFitText: Directive<HTMLElement> = {
  mounted(element) {
    const parent = element.parentElement

    if (!parent) {
      return
    }

    const run = () => fit(element)
    element.classList.add('fit-text')
    run()
    void document.fonts?.ready.then(run)

    if (typeof ResizeObserver !== 'undefined') {
      let lastWidth = parent.clientWidth
      const observer = new ResizeObserver(() => {
        // Only width changes matter; the new font size changes the height.
        if (parent.clientWidth !== lastWidth) {
          lastWidth = parent.clientWidth
          run()
        }
      })
      observer.observe(parent)
      observers.set(element, observer)
    }
  },
  unmounted(element) {
    observers.get(element)?.disconnect()
    observers.delete(element)
  },
}

declare module 'vue' {
  interface GlobalDirectives {
    vFitText: typeof vFitText
  }
}
