/** The site's chapters, numbered like the brand guidelines deck. */
export const CHAPTERS = ['architecture', 'interior', 'design', 'designers', 'press', 'studio'] as const

export type ChapterKey = (typeof CHAPTERS)[number]

/** "01" for Architecture … "06" for Studio, "00" for the index (home). */
export function chapterNumber(key: ChapterKey | null): string {
  return String(key === null ? 0 : CHAPTERS.indexOf(key) + 1).padStart(2, '0')
}
