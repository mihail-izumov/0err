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
const systemMenu = inject<CheckupMenu | null>('system-menu', null)
const siteNav = inject<SiteNav | null>('site-nav', null)

const items = [
  { label: 'Как работаем', to: '/how-it-works', match: 'how' },
  { label: 'Что проверяем', to: '/checkup/roadmap', match: 'checkup' },
  { label: 'Радар', to: '/radar/overview', match: 'radar' },
  { label: 'Условия', to: '/legal', match: 'legal' },
  { label: 'Аналитикам', to: '/pro', match: 'pro' },
  { label: 'Вся система', to: '/', match: 'system' },
] as const

function fly(match: string) {
  if (match === 'checkup') return menu
  if (match === 'system') return systemMenu
  return null
}

function flyOpen(match: string) {
  return fly(match)?.open.value ?? false
}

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
  const box = fly(match)
  if (!box || event.pointerType !== 'mouse') return
  box.show(event.currentTarget as HTMLElement)
}

function onLeave(match: string, event: PointerEvent) {
  const box = fly(match)
  if (!box || event.pointerType !== 'mouse') return
  box.hide()
}

function onFocus(match: string, event: FocusEvent) {
  const box = fly(match)
  if (!box || !finePointer()) return
  box.show(event.currentTarget as HTMLElement)
}

function onClick(match: string, event: MouseEvent) {
  const box = fly(match)
  if (!box) return
  event.preventDefault()
  const anchor = event.currentTarget as HTMLElement
  if (box.open.value) box.close()
  else box.show(anchor)
}

function onLinkClick(match: string, event: MouseEvent) {
  if (systemMenu?.open.value) systemMenu.close()
  if (!menu?.open.value || current.value !== match) return
  event.preventDefault()
  menu.close()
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
        v-if="item.match === 'checkup' || item.match === 'system'"
        type="button"
        :class="{ on: current === item.match, open: flyOpen(item.match) }"
        :aria-current="current === item.match ? 'page' : undefined"
        :aria-expanded="flyOpen(item.match)"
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
@media (min-width: 1100px) {
  .desk { gap: 8px; }
  .desk a,
  .desk button { padding: 0 20px; }
}
@media (max-width: 900px) {
  .desk { display: none; }
  .burger {
    display: inline-flex;
    min-height: 40px;
    padding: 0 18px;
    border-radius: 16px;
    background: var(--light-plate);
    color: var(--light-ink);
    opacity: 1;
    font-size: 15px;
  }
}
</style>
