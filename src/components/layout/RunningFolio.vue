<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import LogomarkOutline from '@/components/ui/LogomarkOutline.vue'
import { useFolio } from '@/composables/useFolio'

const { t } = useI18n()
const folio = useFolio()
</script>

<template>
  <!-- The deck's running corner logomark and folio, set in a rail on the right edge of wide screens. -->
  <div aria-hidden="true" class="pointer-events-none fixed inset-y-0 right-0 z-30 hidden w-rail flex-col items-center justify-between border-l border-grey-dark bg-black py-unit lg:flex">
    <div class="relative h-[60px] w-5">
      <LogomarkOutline class="absolute top-1/2 left-1/2 h-5 w-[60px] -translate-x-1/2 -translate-y-1/2 rotate-90 text-grey-light" />
    </div>
    <Transition
      enter-active-class="transition-opacity duration-500"
      leave-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
      mode="out-in"
    >
      <p v-if="folio" :key="folio.number" class="rotate-180 text-xs font-light whitespace-nowrap text-grey-medium [writing-mode:vertical-rl]">
        {{ t('folio.chapter', { number: folio.number }) }} — <span class="text-grey-light">{{ folio.label }}</span>
      </p>
    </Transition>
  </div>
</template>
