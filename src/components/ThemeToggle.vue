<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useTheme } from '@/composables/useTheme'

const { t } = useI18n()
const { theme, toggleTheme } = useTheme()

const label = computed(() => t(theme.value === 'dark' ? 'a11y.lightMode' : 'a11y.darkMode'))
</script>

<template>
  <!-- Shows the theme you switch to: a sun in dark mode, a moon in light mode. -->
  <button
    type="button"
    class="inline-flex size-11 items-center justify-center transition-colors hover:text-ink-muted"
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <template v-if="theme === 'dark'">
        <circle cx="10" cy="10" r="3.5" />
        <path d="M10 1v2.5M10 16.5V19M1 10h2.5M16.5 10H19M3.64 3.64l1.77 1.77M14.59 14.59l1.77 1.77M3.64 16.36l1.77-1.77M14.59 5.41l1.77-1.77" />
      </template>
      <path v-else d="M17.5 12.1A7.75 7.75 0 1 1 7.9 2.5a6.25 6.25 0 0 0 9.6 9.6Z" stroke-linejoin="round" />
    </svg>
  </button>
</template>
