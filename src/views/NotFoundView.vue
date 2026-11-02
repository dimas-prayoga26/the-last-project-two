<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'

import LogomarkOutline from '@/components/ui/LogomarkOutline.vue'

const { t, locale } = useI18n()

useHead({
  title: () => t('notFound.title'),
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>

<template>
  <section class="relative flex min-h-[80svh] flex-col justify-end gap-8 overflow-hidden px-page pt-20 pb-16">
    <LogomarkOutline class="pointer-events-none absolute top-10 right-page w-[60%] max-w-[640px] text-grey-medium" />
    <h1 class="relative text-[clamp(5rem,30vw,16rem)] leading-none font-normal">404</h1>
    <div class="relative flex flex-col gap-3">
      <p class="text-h2 font-medium">{{ t('notFound.title') }}.</p>
      <p class="text-grey-medium">{{ t('notFound.text') }}</p>
    </div>
    <RouterLink :to="{ name: 'home', params: { locale } }" class="btn-outline relative self-start">← {{ t('notFound.backHome') }}</RouterLink>
  </section>
</template>
