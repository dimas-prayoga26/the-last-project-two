<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import type { ViewMode } from '@/composables/useViewMode'

const mode = defineModel<ViewMode>({ required: true })

const MODES: ViewMode[] = ['grid', 'index']

const { t } = useI18n()
</script>

<template>
  <div role="group" :aria-label="t('a11y.viewMode')" class="-mr-2 flex shrink-0 items-center text-sm">
    <button
      v-for="option in MODES"
      :key="option"
      type="button"
      class="px-2 py-1 transition-colors"
      :class="mode === option ? 'text-white' : 'text-grey-medium hover:text-white'"
      :aria-pressed="mode === option"
      @click="mode = option"
    >
      {{ t(`works.${option}`) }}
    </button>
  </div>
</template>
