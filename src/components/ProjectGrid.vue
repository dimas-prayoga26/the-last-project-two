<script setup lang="ts">
import ProjectCard from '@/components/ProjectCard.vue'
import type { ProjectSummary } from '@/types/api'

withDefaults(
  defineProps<{
    projects: ProjectSummary[]
    loading?: boolean
    /** Number of skeleton cards shown while loading. */
    placeholders?: number
    /** Number of the first card. */
    startAt?: number
  }>(),
  { loading: false, placeholders: 8, startAt: 1 },
)
</script>

<template>
  <div class="grid grid-cols-2 gap-x-unit gap-y-10 md:grid-cols-3 xl:grid-cols-4">
    <ProjectCard
      v-for="(project, position) in projects"
      :key="project.id"
      v-reveal
      :project="project"
      :number="String(position + startAt).padStart(2, '0')"
    />
    <template v-if="loading">
      <div v-for="index in placeholders" :key="`placeholder-${index}`" class="flex flex-col gap-3" aria-hidden="true">
        <div class="aspect-card animate-pulse bg-white/10" />
        <div class="h-4 w-2/3 animate-pulse bg-white/10" />
      </div>
    </template>
  </div>
</template>
