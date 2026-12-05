<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { checkupNav, isBareDoc, loadPage, pageKey, prepNav, radarNav } from '../content/pages'
import { isArchivePath } from '../shared/archive'
import { widgets } from '../widgets'

const route = useRoute()

const key = computed(() => {
  if (route.path === '/how-it-works') return 'how-it-works'
  if (route.path === '/checkups/deep') return 'checkup/deep'
  if (route.path === '/checkups/invest') return 'checkup/invest'
  return pageKey(String(route.params.section), route.params.slug as string | string[] | undefined)
})
const page = computed(() => loadPage(key.value))
const bare = computed(() => isBareDoc(route.path))
const groups = computed(() => {
  if (bare.value) return []
  if (route.params.section === 'radar') return radarNav
  if (route.path.startsWith('/checkup/prep')) return prepNav
  return checkupNav
})
const archived = computed(() => isArchivePath(route.path))

watchEffect(() => {
  document.title = page.value?.title ? `${page.value.title} — Честная цифра` : 'Честная цифра'
})
</script>

<template>
  <main class="doc" :class="{ bare }">
    <aside v-if="!bare">
      <nav v-for="group in groups" :key="group.title" :aria-label="group.title">
        <p>{{ group.title }}</p>
        <RouterLink
          v-for="item in group.items"
          :key="item.to"
          :to="item.to"
          :class="{ on: route.path === item.to }"
        >
          {{ item.text }}
        </RouterLink>
      </nav>
    </aside>
    <article v-if="page">
      <p v-if="archived" class="archive-note">Страница в архиве. В меню её нет.</p>
      <template v-for="(block, index) in page.blocks" :key="index">
        <component :is="widgets[block.name]" v-if="block.kind === 'widget'" />
        <div v-else class="prose" v-html="block.html" />
      </template>
      <component :is="'style'" v-if="page.css">{{ page.css }}</component>
    </article>
    <article v-else>
      <h1>Страница не найдена</h1>
      <p>В этом разделе такой страницы нет.</p>
    </article>
  </main>
</template>

<style scoped>
.doc {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  justify-content: start;
  gap: 28px;
  align-items: start;
  padding: 40px 28px 80px;
}
.doc.bare {
  grid-template-columns: minmax(0, 960px);
  justify-content: center;
}
.doc.bare :deep(.prose p),
.doc.bare :deep(.prose li) {
  max-width: 66ch;
}
.doc.bare :deep(.prose h2) {
  margin-top: 16px;
}
aside {
  position: sticky;
  top: 88px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 16px;
  background: var(--dark-aside);
  border: 1px solid var(--dark-aside-line);
}
nav {
  display: flex;
  flex-direction: column;
  gap: 0;
}
p {
  margin: 0 0 4px;
  padding: 0 8px;
  color: var(--dark-quiet);
  font-family: 'CHC-IBM-Plex-Mono', 'Courier New', monospace;
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
a {
  color: var(--dark-link);
  text-decoration: none;
  font-size: 14px;
  line-height: 1.35;
  padding: 6px 8px;
}
a.on,
a:hover {
  color: var(--dark-lime-hot);
  text-decoration: underline;
  text-underline-offset: 3px;
}
a.on {
  color: var(--dark-lime);
}
.archive-note {
  margin: 0 0 16px;
  color: var(--dark-quiet);
  font-size: 14px;
}
article h1 {
  margin: 0 0 16px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 40px;
  font-weight: 500;
  letter-spacing: -0.03em;
}
@media (max-width: 800px) {
  .doc {
    grid-template-columns: 1fr;
    padding: 20px 16px 64px;
  }
  aside {
    position: static;
  }
}
</style>
