/**
 * The brand shapes (guidelines, shape pages) used as image masks. Their polygons
 * live in brand-tokens.v2.css as --tlp-clip-*; the square shapes need a 1:1 box,
 * the logomark a 3:1 box.
 */
export const SQUARE_SHAPES = ['T', 'P-rot', 'L-rot', 'T-up', 'P', 'L', 'T-left', 'T-right'] as const

export type Shape = (typeof SQUARE_SHAPES)[number] | 'logomark'

/** The square shape for a position in a list, cycling through all of them. */
export function shapeAt(index: number): Shape {
  return SQUARE_SHAPES[((index % SQUARE_SHAPES.length) + SQUARE_SHAPES.length) % SQUARE_SHAPES.length] ?? 'T'
}

/** The CSS variable read by the .shape class (main.css). */
export function shapeStyle(shape: Shape): Record<string, string> {
  return {
    '--shape-clip': `var(--tlp-clip-${shape})`,
  }
}
