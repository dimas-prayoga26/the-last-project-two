<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import PageHeader from '@/components/ui/PageHeader.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { chapterNumber } from '@/composables/useFolio'
import { ApiError, apiPost } from '@/lib/api'
import type { Discipline, MemberApplicationInput } from '@/types/api'

type Field = Exclude<keyof MemberApplicationInput, 'website'>
type TextField = Exclude<Field, 'discipline' | 'message'>

const { t } = useI18n()

const DISCIPLINES: Discipline[] = ['architecture', 'interior', 'design']
const STEPS = ['apply', 'review', 'publish'] as const

const emptyForm = (): MemberApplicationInput => ({
  name: '',
  email: '',
  phone: '',
  city: '',
  discipline: '',
  portfolio_url: '',
  instagram: '',
  message: '',
  website: '',
})
const form = reactive<MemberApplicationInput>(emptyForm())
const fieldErrors = ref<Partial<Record<Field, boolean>>>({})
const status = ref<'idle' | 'sending' | 'sent' | 'failed' | 'rate-limited'>('idle')

const textFields: { name: TextField; label: string; type: string; autocomplete: string; required: boolean; hint?: string }[] = [
  { name: 'name', label: 'name', type: 'text', autocomplete: 'name', required: true },
  { name: 'email', label: 'email', type: 'email', autocomplete: 'email', required: true },
  { name: 'phone', label: 'phone', type: 'tel', autocomplete: 'tel', required: false },
  { name: 'city', label: 'city', type: 'text', autocomplete: 'address-level2', required: true },
  { name: 'instagram', label: 'instagram', type: 'text', autocomplete: 'off', required: false },
  { name: 'portfolio_url', label: 'portfolio', type: 'url', autocomplete: 'url', required: true, hint: 'portfolioHint' },
]

function validate(): boolean {
  fieldErrors.value = {
    name: form.name.trim() === '',
    email: !/^\S+@\S+\.\S+$/.test(form.email.trim()),
    city: form.city.trim() === '',
    discipline: form.discipline === '',
    portfolio_url: !/^https?:\/\/\S+\.\S+/.test(form.portfolio_url.trim()),
    message: form.message.trim() === '',
  }

  return !Object.values(fieldErrors.value).some(Boolean)
}

async function submit(): Promise<void> {
  if (!validate()) {
    return
  }

  status.value = 'sending'

  try {
    await apiPost('/member-applications', form)
    Object.assign(form, emptyForm())
    status.value = 'sent'
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      fieldErrors.value = Object.fromEntries(Object.keys(error.errors).map((field) => [field, true]))
      status.value = 'idle'
    } else {
      status.value = error instanceof ApiError && error.status === 429 ? 'rate-limited' : 'failed'
    }
  }
}

function describedBy(field: Field, hint?: string): string | undefined {
  return [hint ? `join-${field}-hint` : null, fieldErrors.value[field] ? `join-${field}-error` : null].filter(Boolean).join(' ') || undefined
}

useHead({
  title: () => t('join.heading'),
  meta: [{ name: 'description', content: () => t('join.intro') }],
})
</script>

<template>
  <div class="pb-24 md:pb-32">
    <PageHeader
      :eyebrow="`${t('folio.chapter', { number: chapterNumber('studio') })} — ${t('nav.studio')}`"
      :title="t('join.heading')"
      :intro="t('join.intro')"
    />

    <div class="grid grid-cols-12 gap-x-unit gap-y-20 px-page pt-12 md:pt-20">
      <section class="col-span-12 flex flex-col gap-6 lg:col-span-4">
        <SectionHeading :title="t('join.howTitle')" />
        <ol class="flex flex-col">
          <li v-for="(step, position) in STEPS" :key="step" class="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-unit border-b border-grey-dark py-5">
            <span class="text-h2 font-light text-grey-medium tabular-nums">{{ String(position + 1).padStart(2, '0') }}</span>
            <div class="flex flex-col gap-2">
              <h3 class="text-h2">{{ t(`join.steps.${step}`) }}</h3>
              <p class="text-grey-medium">{{ t(`join.steps.${step}Text`) }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section class="col-span-12 flex flex-col gap-10 lg:col-span-7 lg:col-start-6">
        <SectionHeading :title="t('join.form.title')" />

        <div v-if="status === 'sent'" role="status" class="flex flex-col items-start gap-6">
          <p class="text-h2">{{ t('join.form.success') }}</p>
          <button type="button" class="btn-outline" @click="status = 'idle'">{{ t('join.form.sendAnother') }}</button>
        </div>

        <form v-else novalidate class="flex flex-col gap-8" @submit.prevent="submit">
          <div class="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <template v-for="(field, position) in textFields" :key="field.name">
              <div v-if="position === 4" class="flex flex-col gap-1">
                <label for="join-discipline" class="field-label">{{ t('join.form.discipline') }}</label>
                <select
                  id="join-discipline"
                  v-model="form.discipline"
                  name="discipline"
                  required
                  :aria-invalid="fieldErrors.discipline ? 'true' : undefined"
                  :aria-describedby="describedBy('discipline')"
                  class="field-input"
                  :class="{ 'text-grey-medium': form.discipline === '' }"
                >
                  <option value="" disabled>{{ t('join.form.choose') }}</option>
                  <option v-for="discipline in DISCIPLINES" :key="discipline" :value="discipline">{{ t(`nav.${discipline}`) }}</option>
                </select>
                <p v-if="fieldErrors.discipline" id="join-discipline-error" class="text-sm text-grey-light">{{ t('join.errors.discipline') }}</p>
              </div>
              <div class="flex flex-col gap-1" :class="{ 'sm:col-span-2': field.name === 'portfolio_url' }">
                <label :for="`join-${field.name}`" class="field-label">{{ t(`join.form.${field.label}`) }}</label>
                <input
                  :id="`join-${field.name}`"
                  v-model="form[field.name]"
                  :type="field.type"
                  :name="field.name"
                  :autocomplete="field.autocomplete"
                  :required="field.required"
                  :aria-invalid="fieldErrors[field.name] ? 'true' : undefined"
                  :aria-describedby="describedBy(field.name, field.hint)"
                  class="field-input"
                />
                <p v-if="field.hint" :id="`join-${field.name}-hint`" class="text-sm text-grey-medium">{{ t(`join.form.${field.hint}`) }}</p>
                <p v-if="fieldErrors[field.name]" :id="`join-${field.name}-error`" class="text-sm text-grey-light">{{ t(`join.errors.${field.name}`) }}</p>
              </div>
            </template>
          </div>

          <div class="flex flex-col gap-1">
            <label for="join-message" class="field-label">{{ t('join.form.message') }}</label>
            <textarea
              id="join-message"
              v-model="form.message"
              name="message"
              rows="6"
              required
              :aria-invalid="fieldErrors.message ? 'true' : undefined"
              :aria-describedby="describedBy('message', 'messageHint')"
              class="field-input resize-y"
            />
            <p id="join-message-hint" class="text-sm text-grey-medium">{{ t('join.form.messageHint') }}</p>
            <p v-if="fieldErrors.message" id="join-message-error" class="text-sm text-grey-light">{{ t('join.errors.message') }}</p>
          </div>

          <!-- Honeypot: hidden from people, filled in by bots. -->
          <div class="hidden" aria-hidden="true">
            <label for="join-website">Website</label>
            <input id="join-website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
          </div>

          <p v-if="status === 'failed' || status === 'rate-limited'" role="alert" class="text-lg">
            {{ status === 'rate-limited' ? t('join.form.rateLimited') : t('join.form.error') }}
          </p>

          <div>
            <button type="submit" class="btn-primary" :disabled="status === 'sending'">
              {{ status === 'sending' ? t('join.form.sending') : t('join.form.submit') }}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>
