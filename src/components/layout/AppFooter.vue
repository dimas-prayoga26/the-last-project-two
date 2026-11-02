<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import SocialLinks from '@/components/SocialLinks.vue'
import LogomarkOutline from '@/components/ui/LogomarkOutline.vue'
import { STUDIO_PAGES } from '@/composables/useMainMenu'
import { useSiteStore } from '@/stores/site'

const { t, locale } = useI18n()
const site = useSiteStore()
const year = new Date().getFullYear()

function backToTop(): void {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
</script>

<template>
  <!-- Colophon: the last page of the monograph. -->
  <footer class="relative overflow-hidden border-t border-grey-dark px-page pt-16 pb-8 md:pt-24">
    <LogomarkOutline class="pointer-events-none absolute -right-[6%] -bottom-[18%] w-[55%] text-grey-dark max-md:hidden" />

    <div class="relative grid grid-cols-2 gap-x-unit gap-y-12 md:grid-cols-12">
      <div class="col-span-2 flex flex-col gap-6 md:col-span-5">
        <p class="max-w-md text-h2 leading-tight">
          <span class="font-bold">{{ t('home.leadIn') }}</span>
          {{ ' ' }}<span v-if="site.studio?.intro" class="text-grey-medium">{{ site.studio.intro }}</span>
        </p>
        <div class="flex flex-col gap-1 text-sm">
          <a v-if="site.studio?.contact.email" :href="`mailto:${site.studio.contact.email}`" class="link-underline self-start">
            {{ site.studio.contact.email }}
          </a>
          <a v-if="site.studio?.contact.phone" :href="`tel:${site.studio.contact.phone.replace(/\s+/g, '')}`" class="link-underline self-start">
            {{ site.studio.contact.phone }}
          </a>
        </div>
      </div>

      <nav :aria-label="t('a11y.footerNavigation')" class="col-span-2 grid grid-cols-2 gap-x-unit md:col-span-4 md:col-start-7">
        <div class="flex flex-col gap-4">
          <h2 class="label">{{ t('footer.works') }}</h2>
          <ul class="flex flex-col gap-1.5 text-sm">
            <li v-for="discipline in ['architecture', 'interior', 'design']" :key="discipline">
              <RouterLink :to="{ name: 'works', params: { locale, discipline } }" class="link-underline">{{ t(`nav.${discipline}`) }}</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'designers', params: { locale } }" class="link-underline">{{ t('nav.designers') }}</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'press', params: { locale } }" class="link-underline">{{ t('nav.press') }}</RouterLink>
            </li>
          </ul>
        </div>
        <div class="flex flex-col gap-4">
          <h2 class="label">{{ t('footer.studio') }}</h2>
          <ul class="flex flex-col gap-1.5 text-sm">
            <li v-for="page in STUDIO_PAGES" :key="page">
              <RouterLink :to="{ name: page, params: { locale } }" class="link-underline">{{ t(`studio.${page}`) }}</RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="col-span-2 flex flex-col gap-4 md:col-span-2">
        <h2 class="label">{{ t('studio.follow') }}</h2>
        <SocialLinks v-if="site.studio?.socials.length" :links="site.studio.socials" class="text-sm" />
      </div>
    </div>

    <div class="relative mt-20 flex flex-col gap-4 border-t border-grey-dark pt-6 text-xs text-grey-medium sm:flex-row sm:items-center sm:justify-between md:mt-32">
      <p>© {{ year }} The Latest Project. {{ t('footer.rights') }}</p>
      <div class="flex items-center gap-8">
        <LanguageSwitcher class="lg:hidden" />
        <button type="button" class="link-underline text-white" @click="backToTop">{{ t('a11y.backToTop') }} <span aria-hidden="true">↑</span></button>
      </div>
    </div>
  </footer>
</template>
