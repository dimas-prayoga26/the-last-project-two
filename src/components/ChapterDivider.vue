<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  /** "01", "02"… */
  number: string
  title: string
  /** Short grey line under the title, e.g. the categories or a count. */
  meta?: string
  link?: RouteLocationRaw
  linkLabel?: string
}>()

const { t } = useI18n()
</script>

<template>
  <!-- A divider page from the deck: chapter number and display title without a full stop. -->
  <header class="border-t border-grey-dark px-page pt-8 pb-10 md:pt-12 md:pb-14">
    <p class="label">{{ t('folio.chapter', { number }) }}</p>
    <h2 class="mt-8 text-[clamp(2.75rem,13vw,3.5rem)] leading-none font-normal md:mt-14 md:text-display">{{ title }}</h2>
    <div v-if="meta || link" class="mt-6 flex flex-wrap items-baseline justify-between gap-x-unit gap-y-3 text-sm">
      <p v-if="meta" class="text-grey-medium">{{ meta }}</p>
      <RouterLink v-if="link && linkLabel" :to="link" class="link-underline">{{ linkLabel }} <span aria-hidden="true">→</span></RouterLink>
    </div>
  </header>
</template>
