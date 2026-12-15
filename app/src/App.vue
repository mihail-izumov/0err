<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppShell from './components/AppShell.vue'
import CookieBanner from './apply/consent/CookieBanner.vue'
import { isArchivePath } from './shared/archive'

const route = useRoute()
const bare = computed(() => route.name === 'apply' || route.name === 'apply2')

function syncRobots(path: string) {
  const existing = document.head.querySelector('meta[name="robots"]')
  if (!isArchivePath(path) && !path.startsWith('/responses/') && path !== '/apply2') {
    existing?.remove()
    return
  }
  const meta = existing ?? document.head.appendChild(document.createElement('meta'))
  meta.setAttribute('name', 'robots')
  meta.setAttribute('content', 'noindex, nofollow')
}

watchEffect(() => {
  if (route.name === 'home') document.title = 'Честная цифра'
  if (route.name === 'pro') document.title = 'Аналитикам — Честная цифра'
  if (route.name === 'apply') document.title = 'Заявка — Честная цифра'
  if (route.name === 'apply2') document.title = 'Чекап — Честная цифра'
  if (route.name === 'archive') document.title = 'Архив — Честная цифра'
  if (route.name === 'optima-invest') document.title = 'Optima Space — Честная цифра'
  if (route.name === 'checkup-invest') document.title = 'Чекап инвестпроекта — Честная цифра'
  syncRobots(route.path)
})
</script>

<template>
  <AppShell v-if="!bare">
    <RouterView />
  </AppShell>
  <RouterView v-else />
  <CookieBanner />
</template>
