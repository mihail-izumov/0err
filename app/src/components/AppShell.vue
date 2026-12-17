<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { router } from '../router'
import { checkupPanel, isPanelHere, radarInSiteNav, type PanelLink } from '../content/pages'
import BrandLockup from './BrandLockup.vue'
import CheckupMenuFlow from './CheckupMenuFlow.vue'
import NavSwitch from './NavSwitch.vue'
import SiteFooter from './SiteFooter.vue'
import SystemBoard from './SystemBoard.vue'

const route = useRoute()
const panelBody = checkupPanel.filter((item) => !item.apart)
const panelFoot = checkupPanel.filter((item) => item.apart)

function sideHere(item: PanelLink): boolean {
  return isPanelHere(route.path, item)
}
const optimaInvest = computed(() => route.path.startsWith('/optima-space/'))
const light = computed(() => route.path === '/' || route.path === '/pro' || route.path.startsWith('/checkups/presale') || route.path.startsWith('/checkups/invest/') || route.path.startsWith('/legal') || route.path.startsWith('/responses/'))
const hideFooter = computed(() => route.path.replace(/\/+$/, '') === '/start')
const hideSticky = computed(() => route.path === '/start')
const responseNav = computed(() => route.path.startsWith('/responses/'))
const responseCode = computed(() => route.path.split('/')[2] ?? '')
const responseDoc = computed(() => route.path.split('/')[3] ?? '')
const stuck = ref(false)
type MenuKind = 'checkup' | 'system'
const which = ref<MenuKind | null>(null)
const shown = ref<MenuKind>('checkup')
const open = computed(() => which.value !== null)
const lit = ref(false)
const drawer = ref<'closed' | 'root' | 'checkup' | 'system'>('closed')
const drawerOpen = computed(() => drawer.value !== 'closed')
const rootClose = ref<HTMLButtonElement | null>(null)
const subClose = ref<HTMLButtonElement | null>(null)
const systemClose = ref<HTMLButtonElement | null>(null)
const top = ref(0)
const fly = ref<HTMLElement | null>(null)
const root = ref<HTMLElement | null>(null)
const navGuard = ref(false)
let navGuardTimer = 0
const NAV_GUARD_MS = 400
const cards = [
  {
    title: 'Предпродажный чекап',
    mark: '/brand/mark-vpravo.svg',
    links: [
      { text: 'Подробнее', to: '/checkups/presale' },
      { text: 'Заявка', to: '/apply#sell' },
    ],
  },
  {
    title: 'Глубокий чекап',
    mark: '/brand/mark-stupeni.svg',
    links: [
      { text: 'Подробнее', to: '/checkups/deep' },
      { text: 'Заявка', to: '/apply' },
    ],
  },
  {
    title: 'Чекап инвестпроекта',
    mark: '/brand/mark-k-shvu.svg',
    links: [
      { text: 'Подробнее', to: '/checkups/invest' },
      { text: 'Заявка', to: '/apply#boost' },
    ],
  },
]
let anchor: HTMLElement | null = null
let menuKind: MenuKind = 'checkup'
let timer = 0
let frame = 0
let pointing = false
let stopRoute = () => {}

function onScroll() {
  if (route.path === '/') {
    const hero = document.querySelector<HTMLElement>('.home-page .home')
    if (hero) {
      stuck.value = hero.getBoundingClientRect().top <= -hero.offsetHeight * 0.35
    } else {
      stuck.value = window.scrollY > 72
    }
  } else {
    stuck.value = window.scrollY > 72
  }
  if (open.value) place()
}

function responseTo(name: 'request' | 'info'): string {
  return `/responses/${responseCode.value}/${name}`
}

function goTerms(event: Event) {
  const node = document.getElementById('transparent')
  if (!node) return
  event.preventDefault()
  node.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(null, '', `${route.path}#transparent`)
}

function place() {
  if (!anchor) return
  const host = anchor.closest('.bar, .pill') as HTMLElement | null
  if (!host) return
  top.value = Math.max(0, Math.round(host.getBoundingClientRect().bottom))
}

// Крестик модалки стоит на месте липкого меню. После close() клик и pointerenter
// пробиваются в шапку — на 400 мс глушим её (`Р-177`).
function armNavGuard() {
  navGuard.value = true
  root.value?.classList.add('nav-guard')
}

function releaseNavGuardSoon() {
  window.clearTimeout(navGuardTimer)
  navGuardTimer = window.setTimeout(() => {
    navGuard.value = false
    root.value?.classList.remove('nav-guard')
  }, NAV_GUARD_MS)
}

function onDialogPointerDown(event: PointerEvent) {
  const node = event.target
  if (node instanceof Element && node.closest('dialog[open]')) armNavGuard()
}

function onDialogClosed(event: Event) {
  if (!(event.target instanceof HTMLDialogElement)) return
  armNavGuard()
  releaseNavGuardSoon()
}

function showKind(kind: MenuKind, next: HTMLElement) {
  if (navGuard.value) return
  window.clearTimeout(timer)
  menuKind = kind
  anchor = next
  place()
  const ticket = ++frame
  if (which.value) {
    which.value = kind
    return
  }
  requestAnimationFrame(() => {
    if (ticket !== frame) return
    which.value = kind
  })
}

function show(next: HTMLElement) {
  showKind('checkup', next)
}

function hide() {
  window.clearTimeout(timer)
  const ticket = ++frame
  timer = window.setTimeout(() => {
    if (ticket !== frame) return
    which.value = null
  }, 90)
}

function hold() {
  if (navGuard.value) return
  if (anchor) showKind(menuKind, anchor)
  else window.clearTimeout(timer)
}

function close() {
  window.clearTimeout(timer)
  frame += 1
  which.value = null
}

function onPanelDown() {
  pointing = true
}

function onFocusOut(event: FocusEvent) {
  if (pointing) return
  const next = event.relatedTarget as Node | null
  if (next && fly.value?.contains(next)) return
  close()
}

function openDrawer() {
  if (navGuard.value) return
  close()
  drawer.value = 'root'
}

function closeDrawer() {
  drawer.value = 'closed'
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (drawer.value !== 'closed') closeDrawer()
  else close()
}

function onNarrow(event: MediaQueryListEvent) {
  if (event.matches) close()
  else closeDrawer()
}

function onDocPointer(event: PointerEvent) {
  if (!open.value) return
  const node = event.target as HTMLElement | null
  if (node?.closest('.mega-layer, .switch')) {
    pointing = true
    return
  }
  close()
}

function onPointerUp() {
  pointing = false
  if (navGuard.value) releaseNavGuardSoon()
}

function onMenuEnd(event: TransitionEvent) {
  if (event.propertyName !== 'clip-path' || open.value) return
  lit.value = false
}

function syncBodyScrollLock() {
  document.body.style.overflow = open.value || drawer.value !== 'closed' ? 'hidden' : ''
}

watch(which, (value) => {
  if (value) shown.value = value
})

watch(open, (value) => {
  syncBodyScrollLock()
  if (value) {
    lit.value = true
    return
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) lit.value = false
})

watch(drawer, async (value) => {
  syncBodyScrollLock()
  await nextTick()
  if (value === 'root') rootClose.value?.focus()
  if (value === 'checkup') subClose.value?.focus()
  if (value === 'system') systemClose.value?.focus()
})

provide('checkup-menu', {
  open: computed(() => which.value === 'checkup'),
  show,
  hide,
  close,
})
provide('system-menu', {
  open: computed(() => which.value === 'system'),
  show: (next: HTMLElement) => showKind('system', next),
  hide,
  close,
})
provide('site-nav', { drawerOpen, openDrawer, closeDrawer })

const narrowQuery = window.matchMedia('(max-width: 900px)')
const stillQuery = window.matchMedia('(max-width: 999px)')
const stillNarrow = ref(stillQuery.matches)
const stillMark = computed(() => route.path === '/' && stillNarrow.value)

function onStillNarrow() {
  stillNarrow.value = stillQuery.matches
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointerdown', onDocPointer)
  document.addEventListener('pointerdown', onDialogPointerDown, true)
  document.addEventListener('close', onDialogClosed, true)
  narrowQuery.addEventListener('change', onNarrow)
  stillQuery.addEventListener('change', onStillNarrow)
  stopRoute = router.afterEach(() => {
    close()
    closeDrawer()
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('pointerup', onPointerUp)
  document.removeEventListener('pointerdown', onDocPointer)
  document.removeEventListener('pointerdown', onDialogPointerDown, true)
  document.removeEventListener('close', onDialogClosed, true)
  narrowQuery.removeEventListener('change', onNarrow)
  stillQuery.removeEventListener('change', onStillNarrow)
  document.body.style.overflow = ''
  window.clearTimeout(timer)
  window.clearTimeout(navGuardTimer)
  stopRoute()
})
</script>

<template>
    <div ref="root" class="shell" :class="{ field: light, optima: optimaInvest, menu: lit, cover: drawerOpen, 'nav-guard': navGuard, 'is-start': hideFooter }">
    <div class="page" :inert="drawerOpen">
    <div ref="fly" class="fly" @focusout="onFocusOut">
      <header class="bar">
        <BrandLockup :still="stillMark" />
        <NavSwitch v-if="!responseNav" />
        <span class="balance" aria-hidden="true" />
      </header>
      <div
        class="mega-layer"
        :class="{ on: open }"
        :aria-hidden="open ? undefined : 'true'"
        @pointerenter="hold"
        @pointerdown="onPanelDown"
      >
        <div class="mega-scrim" aria-hidden="true" @click="close" />
        <div
          class="mega"
          :class="{ on: open }"
          role="region"
          :aria-label="shown === 'system' ? 'Вся система' : 'Что проверяем'"
          :style="{ paddingTop: `${top}px` }"
          @transitionend="onMenuEnd"
        >
        <SystemBoard v-if="shown === 'system'" @pick="close" />
        <div v-else class="mega-body">
          <div class="sheet">
            <div class="board">
              <article v-for="card in cards" :key="card.title" class="stub">
                <div class="plate">
                  <img :src="card.mark" alt="" />
                </div>
                <h3>{{ card.title }}</h3>
                <p>
                  <RouterLink v-for="link in card.links" :key="link.text + card.title" :to="link.to">
                    {{ link.text }}
                  </RouterLink>
                </p>
              </article>
            </div>
            <nav class="side" aria-label="Страницы чекапов">
              <section>
                <RouterLink
                  v-for="item in panelBody"
                  :key="item.to"
                  :to="item.to"
                  :class="{ here: sideHere(item) }"
                >
                  {{ item.text }}
                </RouterLink>
              </section>
              <section class="foot">
                <RouterLink
                  v-for="item in panelFoot"
                  :key="item.to"
                  :to="item.to"
                  :class="{ here: sideHere(item) }"
                >
                  {{ item.text }}
                </RouterLink>
              </section>
            </nav>
          </div>
          <CheckupMenuFlow />
        </div>
        </div>
      </div>
    </div>
        <div v-if="!hideFooter" class="sticky" :class="{ show: stuck }" :inert="!stuck">
      <div class="pill" :class="{ req: responseNav }">
        <nav v-if="responseNav" class="req-switch" aria-label="Страницы заявки" @click.stop>
          <RouterLink :to="responseTo('request')" :aria-current="responseDoc === 'request' ? 'page' : undefined">Запрос № PS-793</RouterLink>
          <RouterLink :to="responseTo('info')" :aria-current="responseDoc === 'info' ? 'page' : undefined">Быстрый старт</RouterLink>
          <a href="#transparent" @click="goTerms">Условия</a>
        </nav>
        <template v-else>
          <BrandLockup compact :still="stillMark" />
          <NavSwitch />
        </template>
      </div>
    </div>
    <slot />
    <SiteFooter v-if="!hideFooter" />
    </div>
    <div
      class="drawer"
      :class="{ on: drawerOpen }"
      :aria-hidden="drawerOpen ? undefined : 'true'"
    >
      <div v-show="drawer === 'root'" class="pane">
        <div class="drawer-bar end">
          <button ref="rootClose" type="button" class="icon" aria-label="Закрыть меню" @click="closeDrawer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <nav class="rows" aria-label="Разделы">
          <RouterLink to="/how-it-works">Как работаем</RouterLink>
          <button type="button" @click="drawer = 'checkup'">
            Что проверяем
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <RouterLink v-if="radarInSiteNav" to="/radar/overview">Радар</RouterLink>
          <RouterLink to="/legal">Условия</RouterLink>
          <RouterLink to="/pro">Аналитикам</RouterLink>
          <button type="button" @click="drawer = 'system'">
            Вся система
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </nav>
      </div>
      <div v-show="drawer === 'checkup'" class="pane">
        <div class="drawer-bar">
          <button type="button" class="icon" aria-label="Назад" @click="drawer = 'root'">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12l7 7" /></svg>
          </button>
          <p>Что проверяем</p>
          <button ref="subClose" type="button" class="icon" aria-label="Закрыть меню" @click="closeDrawer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div class="sheet">
          <div class="board">
            <article v-for="card in cards" :key="card.title" class="stub">
              <div class="plate">
                <img :src="card.mark" alt="" />
              </div>
              <h3>{{ card.title }}</h3>
              <p>
                <RouterLink v-for="link in card.links" :key="link.text + card.title" :to="link.to">
                  {{ link.text }}
                </RouterLink>
              </p>
            </article>
          </div>
          <nav class="side" aria-label="Страницы чекапов">
            <section>
              <RouterLink
                v-for="item in panelBody"
                :key="item.to"
                :to="item.to"
                :class="{ here: sideHere(item) }"
              >
                {{ item.text }}
              </RouterLink>
            </section>
            <section class="foot">
              <RouterLink
                v-for="item in panelFoot"
                :key="item.to"
                :to="item.to"
                :class="{ here: sideHere(item) }"
              >
                {{ item.text }}
              </RouterLink>
            </section>
          </nav>
          <CheckupMenuFlow />
        </div>
      </div>
      <div v-show="drawer === 'system'" class="pane">
        <div class="drawer-bar">
          <button type="button" class="icon" aria-label="Назад" @click="drawer = 'root'">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12l7 7" /></svg>
          </button>
          <p>Вся система</p>
          <button ref="systemClose" type="button" class="icon" aria-label="Закрыть меню" @click="closeDrawer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <SystemBoard line @pick="closeDrawer" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--dark-field);
  color: var(--dark-ink);
  --nav-action: var(--dark-ink);
  --nav-action-ink: var(--light-ink);
}
.shell.field {
  background: var(--light-field);
  color: var(--light-ink);
  --nav-action: var(--light-ink);
  --nav-action-ink: var(--light-on-ink);
}
.shell.optima {
  background: transparent;
}
.shell.field .pill {
  background: color-mix(in srgb, var(--light-field) 65%, transparent);
  border: 1px solid color-mix(in srgb, var(--light-ink) 10%, transparent);
  box-shadow:
    0 14px 36px var(--light-shadow),
    0 2px 8px color-mix(in srgb, var(--light-ink) 6%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--light-paper) 80%, transparent);
  backdrop-filter: blur(16px) saturate(170%);
  -webkit-backdrop-filter: blur(16px) saturate(170%);
}
.page {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.drawer {
  display: none;
}
.fly {
  display: flex;
  flex-direction: column;
}
.bar {
  position: relative;
  z-index: 36;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  padding: 22px 28px 8px;
}
.shell.menu .bar,
.shell.menu .pill {
  background: var(--light-paper);
  color: var(--light-ink);
  --nav-action: var(--light-ink);
  --nav-action-ink: var(--light-on-ink);
}
.shell.menu .pill {
  border-color: transparent;
  box-shadow: none;
}
.bar :deep(.lockup) {
  justify-self: start;
}
.balance {
  justify-self: end;
}
.mega-layer {
  position: fixed;
  inset: 0;
  z-index: 35;
  pointer-events: none;
  visibility: hidden;
}
.mega-layer.on {
  pointer-events: auto;
  visibility: visible;
}
.mega-scrim {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: default;
  opacity: 0;
  transition: opacity 0.32s ease;
}
.mega-layer.on .mega-scrim {
  opacity: 1;
}
.shell.field .mega-scrim {
  background: color-mix(in srgb, var(--light-ink) 20%, transparent);
  backdrop-filter: blur(14px) saturate(130%);
  -webkit-backdrop-filter: blur(14px) saturate(130%);
}
.shell:not(.field) .mega-scrim {
  background: color-mix(in srgb, var(--dark-canvas) 50%, transparent);
  backdrop-filter: blur(14px) saturate(120%);
  -webkit-backdrop-filter: blur(14px) saturate(120%);
}
.mega {
  position: relative;
  z-index: 1;
  width: 100%;
  max-height: 100dvh;
  height: max-content;
  display: flex;
  flex-direction: column;
  background: var(--light-paper);
  color: var(--light-ink);
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  pointer-events: none;
  visibility: hidden;
  clip-path: inset(0 0 100% 0);
  transition:
    clip-path 0.36s cubic-bezier(0.4, 0, 0.2, 1),
    visibility 0s linear 0.36s;
}
.mega.on {
  pointer-events: auto;
  visibility: visible;
  clip-path: inset(0 0 0 0);
  transition:
    clip-path 0.36s cubic-bezier(0.4, 0, 0.2, 1),
    visibility 0s linear 0s;
}
.mega-body {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}
.sheet {
  flex: none;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 272px;
  align-items: start;
  gap: 36px;
  box-sizing: border-box;
  padding: 28px 40px 36px;
}
.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: auto auto;
  align-content: start;
  gap: 28px 32px;
  min-height: 0;
}
.board::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(100% + 36px);
  width: 1px;
  background: var(--light-line);
}
.stub {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 0;
  min-height: 0;
}
.plate {
  flex: none;
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 14 / 9;
  border-radius: 16px;
  background: var(--light-plate);
}
.plate img {
  position: absolute;
  top: 50%;
  left: 50%;
  height: 72%;
  width: auto;
  transform: translate(-50%, -50%);
}
.stub h3 {
  margin: 4px 0 0;
  text-align: center;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--light-ink);
}
.stub p {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin: 0;
}
.stub a {
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.stub a:hover {
  color: var(--light-ink-deep);
}
.side {
  display: flex;
  flex-direction: column;
  gap: 22px;
  overflow: visible;
  padding: 2px 4px 0 28px;
}
.side section {
  display: flex;
  flex-direction: column;
}
.side section.foot {
  margin-top: 22px;
}
.side p {
  margin: 0 0 6px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: var(--light-quiet);
}
.side a {
  display: block;
  padding: 5px 0;
  color: var(--light-ink);
  text-decoration: none;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
}
.side a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
  text-decoration-skip-ink: none;
}
.side a.here {
  font-weight: 700;
}
.sticky {
  position: fixed;
  z-index: 40;
  top: 12px;
  left: 50%;
  width: max-content;
  max-width: min(960px, calc(100% - 48px));
  transform: translate(-50%, calc(-100% - 28px));
  visibility: hidden;
  pointer-events: none;
  transition: transform 420ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0s linear 420ms;
}
.sticky.show {
  transform: translate(-50%, 0);
  visibility: visible;
  pointer-events: auto;
  transition: transform 420ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0s linear 0s;
}
.shell.nav-guard .bar,
.shell.nav-guard .sticky,
.shell.nav-guard .sticky.show {
  pointer-events: none;
}
.pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 56px;
  padding: 8px 10px 8px 14px;
  border-radius: 999px;
  background: var(--dark-veil);
  border: 1px solid var(--dark-veil-line);
  box-shadow: 0 12px 40px var(--dark-shadow);
  backdrop-filter: blur(16px);
}
.pill > :deep(.lockup),
.pill > :deep(.switch) {
  flex-shrink: 0;
}
.shell.field .pill.req {
  justify-content: center;
  padding: 8px;
  background: color-mix(in srgb, var(--light-paper) 65%, transparent);
  border-color: transparent;
  box-shadow: 0 10px 28px var(--light-shadow);
  backdrop-filter: blur(13px);
  -webkit-backdrop-filter: blur(13px);
}
.req-switch {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.req-switch a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--light-ink);
  border-radius: 999px;
  color: var(--light-ink);
  background: #fff;
  text-decoration: none;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}
.req-switch a[aria-current='page'] {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
@media (prefers-reduced-motion: reduce) {
  .mega,
  .mega.on,
  .mega-scrim,
  .mega-layer.on .mega-scrim,
  .drawer,
  .drawer.on,
  .sticky,
  .sticky.show {
    transition: none;
  }
}
@media (max-width: 900px) {
  .mega-layer {
    display: none;
  }
  .bar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 12px 12px 12px 16px;
  }
  .bar :deep(.switch) {
    justify-self: end;
  }
  .balance { display: none; }
  .mega { display: none; }
  .drawer {
    position: fixed;
    z-index: 70;
    top: var(--gr-vv-top, 0);
    left: var(--gr-vv-left, 0);
    width: var(--gr-vv-w, 100%);
    height: var(--gr-vv-h, 100dvh);
    display: block;
    overflow: auto;
    box-sizing: border-box;
    padding-top: env(safe-area-inset-top, 0px);
    background: var(--light-paper);
    color: var(--light-ink);
    opacity: 0;
    transform: translateY(-100%);
    visibility: hidden;
    pointer-events: none;
    transition:
      transform 0.36s cubic-bezier(0.4, 0, 0.2, 1),
      opacity 0.28s ease,
      visibility 0s linear 0.36s;
  }
  .drawer.on {
    opacity: 1;
    transform: none;
    visibility: visible;
    pointer-events: auto;
    transition:
      transform 0.36s cubic-bezier(0.4, 0, 0.2, 1),
      opacity 0.28s ease,
      visibility 0s linear 0s;
  }
  .drawer-bar {
    position: sticky;
    top: 0;
    z-index: 2;
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 44px;
    align-items: center;
    min-height: 56px;
    padding: 8px 8px 0;
    background: var(--light-paper);
  }
  .drawer-bar.end {
    display: flex;
    justify-content: flex-end;
  }
  .drawer-bar p {
    margin: 0;
    text-align: center;
    font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: var(--light-ink);
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--light-ink);
    cursor: pointer;
  }
  .icon svg,
  .rows svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .rows {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 20px 12px 40px;
  }
  .rows a,
  .rows button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin: 0;
    padding: 18px 16px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    text-align: left;
    text-decoration: none;
    font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
    font-size: 17px;
    font-weight: 500;
    cursor: pointer;
  }
  .rows a:hover,
  .rows a:active,
  .rows button:hover,
  .rows button:active {
    background: var(--light-press);
  }
  .rows svg {
    width: 18px;
    height: 18px;
  }
  .sheet {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    height: auto;
    gap: 8px;
    padding: 8px 0 40px;
  }
  .board {
    align-self: stretch;
    width: 100%;
    height: auto;
    min-height: auto;
    align-content: start;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: none;
    gap: 28px 16px;
    padding: 12px 20px 20px;
  }
  .board::after {
    content: none;
  }
  .stub {
    height: auto;
    min-height: auto;
  }
  .stub h3 {
    font-size: 16px;
  }
  .plate {
    aspect-ratio: 14 / 9;
  }
  .side {
    align-self: stretch;
    box-sizing: border-box;
    width: 100%;
    gap: 0;
    overflow: visible;
    min-height: auto;
    padding: 8px 12px 0;
    border-top: 1px solid var(--light-line);
  }
  .side section {
    gap: 0;
  }
  .side p {
    margin: 18px 20px 6px;
    font-size: 17px;
    font-weight: 600;
    color: var(--light-ink);
  }
  .side a {
    margin: 0;
    padding: 16px 12px;
    border-radius: 8px;
    font-size: 17px;
    font-weight: 600;
  }
  .side a:hover,
  .side a:active {
    background: var(--light-press);
    text-decoration: none;
  }
  .side section.foot {
    margin-top: 4px;
  }
}
@media (max-width: 900px) {
  .sticky {
    width: min(720px, calc(100% - 28px));
    max-width: none;
  }
}
@media (max-width: 760px) {
  .pill {
    border-radius: 24px;
    padding: 8px 8px 8px 12px;
  }
}

.shell.is-start .sticky {
  display: none !important;
}
</style>
