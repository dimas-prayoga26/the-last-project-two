<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import SocialLinks from '@/components/SocialLinks.vue'
import { useMainMenu } from '@/composables/useMainMenu'
import { useSiteStore } from '@/stores/site'

const { t, locale } = useI18n()
const site = useSiteStore()
const menu = useMainMenu()

/** The open sub-list; follows the active chapter until the visitor opens another. */
const expandedKey = ref<string | null>(null)

watch(
  () => menu.value.find((item) => item.active)?.key ?? null,
  (activeKey) => {
    expandedKey.value = activeKey
  },
  { immediate: true },
)

function toggle(key: string): void {
  expandedKey.value = expandedKey.value === key ? null : key
}
</script>

<template>
  <!-- Fixed contents column on wide screens, like the deck's 300 px side column. -->
  <aside
    class="fixed inset-y-0 left-0 z-40 hidden w-sidebar flex-col border-r border-grey-dark bg-black px-unit pt-unit pb-6 lg:flex"
    data-lenis-prevent
  >
    <RouterLink :to="{ name: 'home', params: { locale } }" :aria-label="t('a11y.home')" class="self-start">
      <img src="/brand/tlp-logo-primary-white.svg" alt="" width="150" height="50" class="h-[50px] w-[150px]" />
    </RouterLink>

    <nav :aria-label="t('a11y.mainNavigation')" class="no-scrollbar mt-14 min-h-0 flex-1 overflow-y-auto">
      <RouterLink
        :to="{ name: 'home', params: { locale } }"
        class="mb-3 flex items-baseline gap-4 py-1 text-[0.9375rem] transition-colors"
        :class="$route.name === 'home' ? 'text-white' : 'text-grey-medium hover:text-white'"
      >
        <span class="w-5 text-xs font-light tabular-nums">00</span>
        <span>{{ t('nav.index') }}</span>
      </RouterLink>

      <ul class="flex flex-col border-t border-grey-dark">
        <li v-for="item in menu" :key="item.key" class="border-b border-grey-dark">
          <div class="flex items-center justify-between gap-2">
            <RouterLink
              :to="item.to"
              class="flex flex-1 items-baseline gap-4 py-3 text-[0.9375rem] transition-colors"
              :class="item.active ? 'text-white' : 'text-grey-light hover:text-white'"
              :aria-current="item.active ? 'page' : undefined"
            >
              <span class="w-5 text-xs font-light text-grey-medium tabular-nums">{{ item.number }}</span>
              <span>{{ item.label }}</span>
            </RouterLink>
            <button
              v-if="item.children.length"
              type="button"
              class="flex size-8 items-center justify-center text-grey-medium transition-colors hover:text-white"
              :aria-expanded="expandedKey === item.key"
              :aria-controls="`sidebar-${item.key}`"
              :aria-label="t('a11y.showCategories', { name: item.label })"
              @click="toggle(item.key)"
            >
              <span aria-hidden="true" class="text-base transition-transform duration-300" :class="{ 'rotate-45': expandedKey === item.key }">+</span>
            </button>
          </div>

          <div
            v-if="item.children.length"
            :id="`sidebar-${item.key}`"
            class="grid transition-[grid-template-rows] duration-300 ease-out"
            :class="expandedKey === item.key ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          >
            <ul class="flex min-h-0 flex-col gap-1.5 overflow-hidden pl-9 text-sm" :inert="expandedKey !== item.key">
              <li v-for="child in item.children" :key="child.key" class="first:pt-0.5 last:pb-4">
                <RouterLink :to="child.to" class="menu-link text-grey-medium hover:text-white [&.router-link-active]:text-white">
                  {{ child.label }}
                </RouterLink>
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </nav>

    <div class="flex flex-col gap-6 pt-6 text-sm">
      <RouterLink :to="{ name: 'join', params: { locale } }" class="group flex items-center justify-between border border-grey-dark px-4 py-3 transition-colors hover:border-white hover:bg-white hover:text-black">
        <span>{{ t('nav.join') }}</span>
        <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">→</span>
      </RouterLink>
      <SocialLinks v-if="site.studio?.socials.length" :links="site.studio.socials" class="text-grey-medium [&_a:hover]:text-white" />
      <LanguageSwitcher />
    </div>
  </aside>
</template>
