<script setup lang="ts">
import { computed, inject, type Ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { radarInSiteNav } from '../content/pages'

interface CheckupMenu {
  open: Ref<boolean>
  show: (anchor: HTMLElement) => void
  hide: () => void
  close: () => void
}

interface SiteNav {
  drawerOpen: Ref<boolean>
  openDrawer: () => void
  closeDrawer: () => void
}

const route = useRoute()
const menu = inject<CheckupMenu | null>('checkup-menu', null)
const siteNav = inject<SiteNav | null>('site-nav', null)
const checkupOpen = computed(() => menu?.open.value ?? false)

const items = [
  { label: 'Как работаем', to: '/how-it-works', match: 'how' },
  { label: 'Что проверяем', to: '/checkup/roadmap', match: 'checkup' },
  { label: 'Аналитикам', to: '/pro', match: 'pro' },
  { label: 'Радар', to: '/radar/overview', match: 'radar' },
  { label: 'Условия', to: '/legal', match: 'legal' },
] as const

const visibleItems = computed(() =>
  items.filter((item) => item.match !== 'radar' || radarInSiteNav),
)

const current = computed(() => {
  if (route.path.startsWith('/responses/')) return ''
  if (route.path === '/how-it-works') return 'how'
  if (route.path.startsWith('/legal')) return 'legal'
  if (route.path.startsWith('/checkup')) return 'checkup'
  if (route.path.startsWith('/pro')) return 'pro'
  if (route.path.startsWith('/radar')) return 'radar'
  return ''
})

function finePointer() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function onEnter(match: string, event: PointerEvent) {
  if (match !== 'checkup' || event.pointerType !== 'mouse') return
  menu?.show(event.currentTarget as HTMLElement)
}

function onLeave(match: string, event: PointerEvent) {
  if (match !== 'checkup' || event.pointerType !== 'mouse') return
  menu?.hide()
}

function onFocus(match: string, event: FocusEvent) {
  if (match !== 'checkup' || !finePointer()) return
  menu?.show(event.currentTarget as HTMLElement)
}

function onClick(match: string, event: MouseEvent) {
  if (match !== 'checkup') return
  event.preventDefault()
  const anchor = event.currentTarget as HTMLElement
  if (checkupOpen.value) menu?.close()
  else menu?.show(anchor)
}

function onLinkClick(match: string, event: MouseEvent) {
  if (!checkupOpen.value || current.value !== match) return
  event.preventDefault()
  menu?.close()
}

function onBurger() {
  if (siteNav?.drawerOpen.value) siteNav.closeDrawer()
  else siteNav?.openDrawer()
}
</script>

<template>
  <nav class="switch" aria-label="Разделы">
    <span class="desk">
    <template v-for="item in visibleItems" :key="item.match">
      <button
        v-if="item.match === 'checkup'"
        type="button"
        :class="{ on: current === item.match, open: checkupOpen }"
        :aria-current="current === item.match ? 'page' : undefined"
        :aria-expanded="checkupOpen"
        aria-haspopup="true"
        @pointerenter="onEnter(item.match, $event)"
        @pointerleave="onLeave(item.match, $event)"
        @focus="onFocus(item.match, $event)"
        @click="onClick(item.match, $event)"
      >
        {{ item.label }}
      </button>
      <RouterLink
        v-else
        :to="item.to"
        :class="{ on: current === item.match }"
        :aria-current="current === item.match ? 'page' : undefined"
        @click="onLinkClick(item.match, $event)"
      >
        {{ item.label }}
      </RouterLink>
    </template>
    </span>
    <button
      type="button"
      class="burger"
      :aria-expanded="siteNav?.drawerOpen.value ?? false"
      @click="onBurger"
    >
      Меню
    </button>
  </nav>
</template>

<style scoped>
.switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.desk {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.burger {
  display: none;
}
a,
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  opacity: 0.55;
  text-decoration: none;
  font-family: 'SF Pro Display', Inter, -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  cursor: pointer;
}
a.on,
button.on,
button.open,
.desk a:hover,
.desk button:hover {
  opacity: 1;
}
button.open,
.desk a:hover,
.desk button:hover {
  background: var(--light-press);
  color: var(--light-ink);
}
@media (max-width: 900px) {
  .desk { display: none; }
  .burger {
    display: inline-flex;
    min-height: 40px;
    padding: 0 18px;
    border-radius: 10px;
    background: var(--light-plate);
    color: var(--light-ink);
    opacity: 1;
    font-size: 15px;
  }
}
</style>
