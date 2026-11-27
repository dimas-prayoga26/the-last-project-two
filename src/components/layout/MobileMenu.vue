<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import SocialLinks from '@/components/SocialLinks.vue'
import type { MenuItem } from '@/composables/useMainMenu'
import { lockScroll } from '@/composables/useSmoothScroll'
import { useSiteStore } from '@/stores/site'

defineProps<{ items: MenuItem[] }>()

const isOpen = defineModel<boolean>('open', { required: true })

const { t, locale } = useI18n()
const site = useSiteStore()
const expandedKey = ref<string | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    isOpen.value = false
  }
}

watch(isOpen, async (value) => {
  lockScroll('mobile-menu', value)

  if (value) {
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    closeButton.value?.focus()
  } else {
    window.removeEventListener('keydown', onKeydown)
    expandedKey.value = null
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  lockScroll('mobile-menu', false)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      leave-active-class="transition-opacity duration-200 ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        role="dialog"
        aria-modal="true"
        :aria-label="t('a11y.mainNavigation')"
        data-lenis-prevent
        class="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-black text-white lg:hidden"
      >
        <div class="flex h-bar shrink-0 items-center justify-between border-b border-grey-dark px-page">
          <RouterLink :to="{ name: 'home', params: { locale } }" :aria-label="t('a11y.home')" @click="isOpen = false">
            <img src="/brand/tlp-logo-primary-white.svg" alt="" width="96" height="32" class="h-8 w-24" />
          </RouterLink>
          <button
            ref="closeButton"
            type="button"
            class="-mr-2.5 flex size-11 items-center justify-center transition-opacity hover:opacity-60"
            :aria-label="t('a11y.close')"
            @click="isOpen = false"
          >
            <span class="relative size-6" aria-hidden="true">
              <span class="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rotate-45 bg-white" />
              <span class="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 -rotate-45 bg-white" />
            </span>
          </button>
        </div>

        <nav class="flex-1 px-page pt-6 pb-10">
          <ul class="flex flex-col">
            <li v-for="item in items" :key="item.key" class="border-b border-grey-dark">
              <div class="flex items-center justify-between gap-4">
                <RouterLink :to="item.to" class="flex flex-1 items-baseline gap-4 py-3" @click="isOpen = false">
                  <span class="w-6 text-xs font-light text-grey-medium tabular-nums">{{ item.number }}</span>
                  <span class="text-[clamp(2rem,9vw,3.25rem)] leading-none" :class="item.active ? 'text-white' : 'text-grey-light'">{{ item.label }}</span>
                </RouterLink>
                <button
                  v-if="item.children.length"
                  type="button"
                  class="flex size-11 items-center justify-center text-2xl text-grey-medium"
                  :aria-expanded="expandedKey === item.key"
                  :aria-label="t('a11y.showCategories', { name: item.label })"
                  @click="expandedKey = expandedKey === item.key ? null : item.key"
                >
                  <span aria-hidden="true" class="transition-transform duration-300" :class="{ 'rotate-45': expandedKey === item.key }">+</span>
                </button>
              </div>

              <ul v-if="expandedKey === item.key" class="flex flex-col gap-2.5 pb-5 pl-10">
                <li v-for="child in item.children" :key="child.key">
                  <RouterLink :to="child.to" class="text-lg text-grey-light" @click="isOpen = false">{{ child.label }}</RouterLink>
                </li>
              </ul>
            </li>
          </ul>

          <RouterLink :to="{ name: 'join', params: { locale } }" class="btn-primary mt-10 w-full justify-between" @click="isOpen = false">
            {{ t('nav.join') }} <span aria-hidden="true">→</span>
          </RouterLink>
        </nav>

        <div class="flex items-end justify-between gap-unit px-page pb-8 text-sm">
          <SocialLinks v-if="site.studio?.socials.length" :links="site.studio.socials" class="text-grey-light" />
          <LanguageSwitcher />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
