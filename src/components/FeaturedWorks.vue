<script setup lang="ts">
import ProjectCard from '@/components/ProjectCard.vue'
import type { ProjectSummary } from '@/types/api'

withDefaults(
  defineProps<{
    /** The first work opens large, the next ones follow as cards (three works fill one row on wide screens). */
    projects: ProjectSummary[]
    loading?: boolean
    /** Number of the first card. */
    startAt?: number
  }>(),
  { loading: false, startAt: 1 },
)
</script>

<template>
  <!-- Norm-style opening: one wide image next to portrait cards, all the same height on wide screens. -->
  <div class="grid grid-cols-2 gap-x-unit gap-y-10 lg:grid-cols-4">
    <ProjectCard
      v-for="(project, position) in projects"
      :key="project.id"
      v-reveal
      :project="project"
      :number="String(position + startAt).padStart(2, '0')"
      :class="position === 0 ? 'col-span-2' : 'col-span-1'"
      :variant="position === 0 ? 'full' : 'card'"
      :media-class="position === 0 ? 'aspect-[8/5]' : 'aspect-card'"
      :sizes="position === 0 ? '(min-width: 1024px) 45vw, 100vw' : '(min-width: 1024px) 22vw, 50vw'"
    />
    <template v-if="loading && !projects.length">
      <div class="col-span-2 aspect-[8/5] animate-pulse bg-white/5" aria-hidden="true" />
      <div v-for="index in 2" :key="index" class="aspect-card animate-pulse bg-white/5" aria-hidden="true" />
    </template>
  </div>
</template>
