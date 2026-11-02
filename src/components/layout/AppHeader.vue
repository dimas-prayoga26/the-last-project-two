<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import MobileMenu from '@/components/layout/MobileMenu.vue'
import { useMainMenu } from '@/composables/useMainMenu'

const { t, locale } = useI18n()
const route = useRoute()
const menu = useMainMenu()
const mobileOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <!-- Slim bar below lg; the sidebar takes over on wide screens. -->
  <header class="fixed inset-x-0 top-0 z-40 flex h-bar items-center justify-between border-b border-grey-dark bg-black px-page lg:hidden">
    <RouterLink :to="{ name: 'home', params: { locale } }" :aria-label="t('a11y.home')">
      <img src="/brand/tlp-logo-primary-white.svg" alt="" width="96" height="32" class="h-8 w-24" />
    </RouterLink>
    <button
      type="button"
      class="nav-link py-1 text-[0.9375rem]"
      :aria-label="t('a11y.openMenu')"
      aria-haspopup="dialog"
      :aria-expanded="mobileOpen"
      @click="mobileOpen = true"
    >
      {{ t('nav.menu') }}
    </button>
  </header>

  <MobileMenu v-model:open="mobileOpen" :items="menu" />
</template>
