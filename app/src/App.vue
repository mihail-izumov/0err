<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppShell from './components/AppShell.vue'
import { isArchivePath } from './shared/archive'

const route = useRoute()
const bare = computed(() => route.name === 'apply')

function syncRobots(path: string) {
  const existing = document.head.querySelector('meta[name="robots"]')
  if (!isArchivePath(path) && !path.startsWith('/responses/')) {
    existing?.remove()
    return
  }
  const meta = existing ?? document.head.appendChild(document.createElement('meta'))
  meta.setAttribute('name', 'robots')
  meta.setAttribute('content', 'noindex, nofollow')
}

watchEffect(() => {
  if (route.name === 'home') document.title = 'Честная цифра'
  if (route.name === 'apply') document.title = 'Чекап — Честная цифра'
  if (route.name === 'archive') document.title = 'Архив — Честная цифра'
  syncRobots(route.path)
})
</script>

<template>
  <AppShell v-if="!bare">
    <RouterView />
  </AppShell>
  <RouterView v-else />
</template>
