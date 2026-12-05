<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { SCOPE, isScopeId, type ScopeId } from '../presale/catalog'
import { renderMarkdown } from '../presale/parse'
import { SCOPE_MD } from '../presale/sources'
import Transparent from '../presale/Transparent.vue'
import { heldPageScroll } from '../shared/page-scroll'
import { withSiteBase } from '../shared/site-base'

const route = useRoute()
const frame = ref<HTMLIFrameElement | null>(null)
const dialog = ref<HTMLDialogElement | null>(null)
const active = ref<ScopeId | ''>('')
const scopeHtml = computed(() => (active.value ? renderMarkdown(SCOPE_MD[active.value]) : ''))

const code = computed(() => {
  const value = String(route.params.code ?? '')
  return /^[A-Za-z0-9-]+$/.test(value) ? value : ''
})
const doc = computed(() => {
  const value = String(route.params.doc ?? '').replace(/\.html$/i, '')
  return /^[a-z0-9-]+$/.test(value) ? value : ''
})
const htmlFile: Record<string, string> = { request: 'blank.html', info: 'guide.html' }
const src = computed(() => (code.value && htmlFile[doc.value] ? withSiteBase(`/responses/${code.value}/${htmlFile[doc.value]}`, import.meta.env.BASE_URL) : ''))
const pdfName = computed(() => (code.value && (doc.value === 'request' || doc.value === 'info') ? `${code.value}-${doc.value}.pdf` : ''))
const pdf = computed(() => (code.value && pdfName.value ? withSiteBase(`/responses/${code.value}/${pdfName.value}`, import.meta.env.BASE_URL) : ''))
const showHead = computed(() => code.value === 'PS793' && (doc.value === 'request' || doc.value === 'info'))

function page(name: 'request' | 'info'): string {
  return withSiteBase(`/responses/PS793/${name}`, import.meta.env.BASE_URL)
}

function goTerms(event: Event) {
  const node = document.getElementById('transparent')
  if (!node) return
  event.preventDefault()
  node.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(null, '', `${route.path}#transparent`)
}

function showScope(id: ScopeId) {
  active.value = id
  nextTick(() => {
    if (dialog.value && !dialog.value.open) dialog.value.showModal()
  })
}

function closeScope() {
  dialog.value?.close()
  active.value = ''
}

function onMessage(event: MessageEvent) {
  if (event.origin !== location.origin) return
  if (event.source !== frame.value?.contentWindow) return
  const data = event.data
  if (!data || data.type !== '0err-scope' || !isScopeId(data.id)) return
  showScope(data.id)
}

let placed = false
let follow = 0

onMounted(() => {
  document.documentElement.classList.add('lock-scroll')
  window.addEventListener('message', onMessage)
})
onUnmounted(() => {
  cancelAnimationFrame(follow)
  document.documentElement.classList.remove('lock-scroll')
  window.removeEventListener('message', onMessage)
})

function applyHeldScroll() {
  const spot = heldPageScroll()
  if (spot.kind === 'keep') return
  if (spot.kind === 'saved') {
    window.scrollTo({ left: spot.left, top: spot.top, behavior: 'auto' })
    return
  }
  if (spot.kind === 'hash') {
    const id = decodeURIComponent(spot.hash.replace(/^#/, ''))
    const el = document.getElementById(id)
    if (!el) {
      window.scrollTo({ left: 0, top: 0, behavior: 'auto' })
      return
    }
    const top = el.getBoundingClientRect().top + window.scrollY - spot.top
    window.scrollTo({ left: 0, top: Math.max(0, top), behavior: 'auto' })
    return
  }
  window.scrollTo({ left: 0, top: 0, behavior: 'auto' })
}

function fit(force: boolean) {
  const node = frame.value
  const doc = node?.contentDocument
  if (!node || !doc) return
  const before = window.scrollY
  node.style.height = `${Math.ceil(doc.documentElement.scrollHeight)}px`
  if (force || !placed) {
    placed = true
    applyHeldScroll()
    cancelAnimationFrame(follow)
    follow = requestAnimationFrame(() => {
      if (!document.documentElement.classList.contains('lock-scroll')) return
      applyHeldScroll()
    })
    return
  }
  if (window.scrollY !== before) window.scrollTo({ left: window.scrollX, top: before, behavior: 'auto' })
}

function onLoad() {
  const doc = frame.value?.contentDocument
  if (!doc) return
  const raw = doc.title.trim()
  if (raw) document.title = raw.includes('Честная цифра') ? raw : `${raw} — Честная цифра`
  fit(true)
  void doc.fonts?.ready.then(() => fit(false))
}

watch(src, () => { placed = false })

watch([code, doc], ([nextCode]) => {
  if (nextCode) document.title = 'Заявка — Честная цифра'
}, { immediate: true })

</script>

<template>
  <div class="request">
    <header v-if="showHead" class="mast">
      <div class="mast-top">
        <h1>Предпродажный чекап</h1>
      </div>
      <p>Активити-парк «Суперленд», Самара, ТРЦ «Космопорт», 3 этаж.</p>
      <nav class="pages" aria-label="Страницы заявки">
        <RouterLink :to="page('request')" :aria-current="doc === 'request' ? 'page' : undefined">Запрос № PS-793</RouterLink>
        <RouterLink :to="page('info')" :aria-current="doc === 'info' ? 'page' : undefined">Быстрый старт</RouterLink>
        <a href="#transparent" @click="goTerms">Условия</a>
      </nav>
    </header>
    <iframe v-if="src" :key="src" ref="frame" class="frame" :src="src" title="Заявка" scrolling="no" @load="onLoad" />
    <div class="tail">
      <Transparent />
    </div>
    <a v-if="pdf" class="print" :href="pdf" :download="pdfName" target="_blank" rel="noopener">Распечатать</a>
    <dialog ref="dialog" class="scope" @cancel.prevent="closeScope" @click.self="closeScope">
      <div v-if="active" class="scope-body">
        <div class="scope-bar">
          <div class="scope-tabs" role="tablist" aria-label="Направления">
            <button
              v-for="item in SCOPE"
              :key="item.id"
              type="button"
              role="tab"
              :aria-selected="item.id === active"
              :class="{ on: item.id === active }"
              @click="showScope(item.id)"
            >{{ item.title }}</button>
          </div>
          <button type="button" class="scope-x" aria-label="Закрыть" @click="closeScope">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div class="scope-md" v-html="scopeHtml" />
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.mast {
  padding: 28px 16px 4px;
  background: #fff;
  color: var(--light-ink);
}
.mast-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  width: min(1100px, 100%);
  margin: 0 auto;
}
.mast h1 {
  margin: 0;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.05;
}
.mast p {
  width: min(1100px, 100%);
  margin: 10px auto 0;
  color: var(--light-muted, #5e6758);
  font-size: 16px;
}
.pages {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: min(1100px, 100%);
  margin: 14px auto 0;
}
.pages a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--light-ink);
  border-radius: 999px;
  color: var(--light-ink);
  background: transparent;
  text-decoration: none;
  font-weight: 600;
}
.pages a[aria-current='page'] {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.frame {
  display: block;
  width: 100%;
  border: 0;
  background: #fff;
  overflow: hidden;
}
.tail {
  padding: 88px 16px 8px;
  background: #fff;
}
.print {
  position: fixed;
  z-index: 30;
  left: 50%;
  bottom: 14px;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 22px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  text-decoration: none;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 10px 28px var(--light-shadow);
}
:global(.shell.field:has(.request)) {
  background: #fff;
  padding-bottom: 84px;
}
.scope {
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  border: 0;
  padding: 12px;
  background: transparent;
  color: var(--light-ink);
}
.scope::backdrop { background: rgba(20, 24, 16, 0.46); }
.scope-body {
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  margin: 0 auto;
  background: var(--light-paper);
  border-radius: 20px;
  overflow: hidden;
}
.scope-bar { display: flex; gap: 8px; align-items: flex-start; padding: 16px 16px 0; }
.scope-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.scope-tabs button {
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  border-radius: 999px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  min-height: 36px;
  padding: 0 12px;
}
.scope-tabs button.on { background: var(--light-ink); color: var(--light-on-ink); border-color: var(--light-ink); }
.scope-x {
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  cursor: pointer;
}
.scope-x svg {
  width: 36px;
  height: 36px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: butt;
}
.scope-md { overflow: auto; padding: 8px 22px 18px; }
.scope-md :deep(h2) { margin: 8px 0; font-size: 28px; letter-spacing: -0.03em; }
.scope-md :deep(h3) { margin: 18px 0 8px; font-size: 18px; }
.scope-md :deep(p), .scope-md :deep(li), .scope-md :deep(td) { color: var(--light-muted); line-height: 1.5; }
.scope-md :deep(blockquote) {
  margin: 8px 0 12px;
  padding-left: 12px;
  border-left: 2px solid var(--light-line);
}
.scope-md :deep(table) { width: 100%; border-collapse: collapse; font-size: 14px; margin: 8px 0 16px; }
.scope-md :deep(th), .scope-md :deep(td) { border-bottom: 1px solid var(--light-line); padding: 8px 10px; text-align: left; vertical-align: top; }
.scope-md :deep(th) { color: var(--light-ink); font-weight: 700; }
</style>

<style>
html.lock-scroll,
html.lock-scroll * {
  overflow-anchor: none;
}
</style>
