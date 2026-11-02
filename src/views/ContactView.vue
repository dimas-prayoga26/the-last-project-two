<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import PageHeader from '@/components/ui/PageHeader.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { chapterNumber } from '@/composables/useFolio'
import { ApiError, apiPost } from '@/lib/api'
import { useSiteStore } from '@/stores/site'
import type { ContactMessageInput } from '@/types/api'

type Field = 'name' | 'email' | 'phone' | 'subject' | 'message'

const { t } = useI18n()
const route = useRoute()
const site = useSiteStore()
const contact = computed(() => site.studio?.contact ?? null)

const emptyForm = (): ContactMessageInput => ({ name: '', email: '', phone: '', subject: '', message: '', website: '' })
const form = reactive<ContactMessageInput>(emptyForm())

// A link such as "Collaborate with …" can prefill the subject (?subject=), once on arrival.
if (typeof route.query.subject === 'string') {
  form.subject = route.query.subject.slice(0, 150)
}

const fieldErrors = ref<Partial<Record<Field, boolean>>>({})
const status = ref<'idle' | 'sending' | 'sent' | 'failed' | 'rate-limited'>('idle')

const fields: { name: Field; type: string; autocomplete: string; required: boolean }[] = [
  { name: 'name', type: 'text', autocomplete: 'name', required: true },
  { name: 'email', type: 'email', autocomplete: 'email', required: true },
  { name: 'phone', type: 'tel', autocomplete: 'tel', required: false },
  { name: 'subject', type: 'text', autocomplete: 'off', required: false },
]

function validate(): boolean {
  fieldErrors.value = {
    name: form.name.trim() === '',
    email: !/^\S+@\S+\.\S+$/.test(form.email.trim()),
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
    await apiPost('/contact-messages', form)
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

const whatsappUrl = computed(() => (contact.value?.whatsapp ? `https://wa.me/${contact.value.whatsapp.replace(/\D/g, '')}` : null))

useHead({
  title: () => t('contact.title'),
  meta: [{ name: 'description', content: () => t('contact.intro') }],
})
</script>

<template>
  <div class="pb-24 md:pb-32">
    <PageHeader
      :eyebrow="`${t('folio.chapter', { number: chapterNumber('studio') })} — ${t('nav.studio')}`"
      :title="t('contact.title')"
      :intro="t('contact.intro')"
    />

    <div class="grid grid-cols-12 gap-x-unit gap-y-20 px-page pt-12 md:pt-20">
      <section class="col-span-12 flex flex-col gap-6 lg:col-span-5">
        <SectionHeading :title="t('contact.details')" />
        <dl class="flex flex-col">
          <div v-if="contact?.email" class="border-b border-grey-dark py-4">
            <dt class="label">{{ t('contact.email') }}</dt>
            <dd class="mt-1 text-h2 break-all"><a :href="`mailto:${contact.email}`" class="link-underline">{{ contact.email }}</a></dd>
          </div>
          <div v-if="contact?.phone" class="border-b border-grey-dark py-4">
            <dt class="label">{{ t('contact.phone') }}</dt>
            <dd class="mt-1 text-h2"><a :href="`tel:${contact.phone.replace(/\s+/g, '')}`" class="link-underline">{{ contact.phone }}</a></dd>
          </div>
          <div v-if="whatsappUrl" class="border-b border-grey-dark py-4">
            <dt class="label">{{ t('contact.whatsapp') }}</dt>
            <dd class="mt-1 text-h2">
              <a :href="whatsappUrl" target="_blank" rel="noopener noreferrer" class="link-underline">{{ contact?.whatsapp }}</a>
            </dd>
          </div>
          <div v-if="contact?.address" class="border-b border-grey-dark py-4">
            <dt class="label">{{ t('contact.address') }}</dt>
            <dd class="mt-1 text-h2 whitespace-pre-line">{{ contact.address }}</dd>
            <dd v-if="contact.map_url" class="mt-2">
              <a :href="contact.map_url" target="_blank" rel="noopener noreferrer" class="link-underline text-sm">
                {{ t('contact.openMap') }} <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
          <div v-if="contact?.office_hours" class="border-b border-grey-dark py-4">
            <dt class="label">{{ t('contact.hours') }}</dt>
            <dd class="mt-1 text-lg">{{ contact.office_hours }}</dd>
          </div>
        </dl>
      </section>

      <section class="col-span-12 flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
        <SectionHeading :title="t('contact.form.title')" />

        <div v-if="status === 'sent'" role="status" class="flex flex-col items-start gap-6">
          <p class="text-h2">{{ t('contact.form.success') }}</p>
          <button type="button" class="btn-outline" @click="status = 'idle'">{{ t('contact.form.sendAnother') }}</button>
        </div>

        <form v-else novalidate class="flex flex-col gap-8" @submit.prevent="submit">
          <div class="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div v-for="field in fields" :key="field.name" class="flex flex-col gap-1">
              <label :for="`contact-${field.name}`" class="field-label">{{ t(`contact.form.${field.name}`) }}</label>
              <input
                :id="`contact-${field.name}`"
                v-model="form[field.name]"
                :type="field.type"
                :name="field.name"
                :autocomplete="field.autocomplete"
                :required="field.required"
                :aria-invalid="fieldErrors[field.name] ? 'true' : undefined"
                :aria-describedby="fieldErrors[field.name] ? `contact-${field.name}-error` : undefined"
                class="field-input"
              />
              <p v-if="fieldErrors[field.name]" :id="`contact-${field.name}-error`" class="text-sm text-grey-light">{{ t(`contact.errors.${field.name}`) }}</p>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <label for="contact-message" class="field-label">{{ t('contact.form.message') }}</label>
            <textarea
              id="contact-message"
              v-model="form.message"
              name="message"
              rows="6"
              required
              :aria-invalid="fieldErrors.message ? 'true' : undefined"
              :aria-describedby="fieldErrors.message ? 'contact-message-error' : undefined"
              class="field-input resize-y"
            />
            <p v-if="fieldErrors.message" id="contact-message-error" class="text-sm text-grey-light">{{ t('contact.errors.message') }}</p>
          </div>

          <!-- Honeypot: hidden from people, filled in by bots. -->
          <div class="hidden" aria-hidden="true">
            <label for="contact-website">Website</label>
            <input id="contact-website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
          </div>

          <p v-if="status === 'failed' || status === 'rate-limited'" role="alert" class="text-lg">
            {{ status === 'rate-limited' ? t('contact.form.rateLimited') : t('contact.form.error') }}
          </p>

          <div>
            <button type="submit" class="btn-primary" :disabled="status === 'sending'">
              {{ status === 'sending' ? t('contact.form.sending') : t('contact.form.submit') }}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>
