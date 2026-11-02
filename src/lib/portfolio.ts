import type { ProjectSummary } from '@/types/api'

/**
 * A designer's signature works: featured works first (in portfolio order),
 * then the most recent of the rest.
 */
export function signatureWorks(projects: ProjectSummary[], count = 3): ProjectSummary[] {
  const featured = projects.filter((project) => project.is_featured)
  const latest = projects
    .filter((project) => !project.is_featured)
    .map((project, position) => ({ project, position }))
    .sort((a, b) => (b.project.year ?? 0) - (a.project.year ?? 0) || a.position - b.position)
    .map(({ project }) => project)

  return [...featured, ...latest].slice(0, count)
}

/** Width-to-height ratio of an image, for layouts that keep it (4:3 when unknown). */
export function ratioOf(media: { width: number | null; height: number | null }): number {
  return media.width && media.height ? media.width / media.height : 4 / 3
}
