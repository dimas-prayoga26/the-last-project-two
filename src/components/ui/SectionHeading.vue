<script setup lang="ts">
defineProps<{
  title: string
  /** Small grey number or count shown before the title. */
  number?: string
}>()
</script>

<template>
  <!-- Side heading from the deck: Medium, closed with a full stop. -->
  <div class="flex flex-wrap items-baseline justify-between gap-x-unit gap-y-3 border-t border-grey-dark pt-5">
    <h2 class="flex items-baseline gap-4 text-h2 font-medium">
      <span v-if="number" class="text-sm font-light text-grey-medium tabular-nums">{{ number }}</span>
      <span>{{ title }}.</span>
    </h2>
    <slot />
  </div>
</template>
