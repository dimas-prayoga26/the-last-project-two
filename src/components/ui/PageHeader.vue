<script setup lang="ts">
defineProps<{
  title: string
  /** Small line above the title, e.g. "Chapter 01". */
  eyebrow?: string
  intro?: string | null
}>()
</script>

<template>
  <header class="border-b border-grey-dark px-page pt-14 pb-10 md:pt-24 md:pb-14">
    <p v-if="eyebrow" class="label mb-8 md:mb-14">{{ eyebrow }}</p>
    <h1 class="text-[clamp(2.5rem,12vw,3.5rem)] leading-none font-normal text-balance break-words hyphens-auto md:text-display">{{ title }}</h1>
    <p v-if="intro" class="mt-8 max-w-4xl text-lead text-grey-medium md:mt-10">{{ intro }}</p>
    <slot />
  </header>
</template>
