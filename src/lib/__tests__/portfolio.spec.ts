import { describe, expect, it } from 'vitest'

import { ratioOf, signatureWorks } from '@/lib/portfolio'
import type { ProjectSummary } from '@/types/api'

function work(id: number, year: number | null, featured = false): ProjectSummary {
  return {
    id,
    slug: `work-${id}`,
    title: `Work ${id}`,
    summary: null,
    year,
    location: null,
    is_featured: featured,
    discipline: 'architecture',
    category: { id: 1, discipline: 'architecture', name: 'Residential', slug: 'residential' },
    cover: null,
    designers: [],
  }
}

describe('signatureWorks', () => {
  it('puts featured works first, then the most recent others', () => {
    const projects = [work(1, 2019), work(2, 2024), work(3, 2021, true), work(4, 2025)]

    expect(signatureWorks(projects).map((project) => project.id)).toEqual([3, 4, 2])
  })

  it('keeps portfolio order between works of the same year and puts unknown years last', () => {
    const projects = [work(1, null), work(2, 2023), work(3, 2023)]

    expect(signatureWorks(projects, 5).map((project) => project.id)).toEqual([2, 3, 1])
  })
})

describe('ratioOf', () => {
  it('returns width over height, or 4:3 without dimensions', () => {
    expect(ratioOf({ width: 1600, height: 800 })).toBe(2)
    expect(ratioOf({ width: null, height: 800 })).toBeCloseTo(4 / 3)
  })
})
