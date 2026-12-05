<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { SCOPE, isScopeId, type ScopeId } from '../presale/catalog'
import { renderMarkdown } from '../presale/parse'
import { SCOPE_MD } from '../presale/sources'

const route = useRoute()
const dialog = ref<HTMLDialogElement | null>(null)
const active = ref<ScopeId | ''>('')

const html = computed(() => (active.value ? renderMarkdown(SCOPE_MD[active.value]) : ''))

function show(id: ScopeId, push: boolean) {
  active.value = id
  const hash = `#${id}`
  if (push && location.hash !== hash) history.pushState(null, '', hash)
  if (!push && location.hash !== hash) history.replaceState(null, '', hash)
  nextTick(() => {
    if (dialog.value && !dialog.value.open) dialog.value.showModal()
  })
}

function close() {
  if (location.hash) history.pushState(null, '', location.pathname)
  dialog.value?.close()
  active.value = ''
}

function sync() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (isScopeId(id)) show(id, false)
  else if (dialog.value?.open) {
    dialog.value.close()
    active.value = ''
  }
}

function onTab(id: ScopeId) {
  active.value = id
  history.replaceState(null, '', `#${id}`)
}

onMounted(() => {
  document.title = 'Состав диагностики — Честная цифра'
  sync()
  window.addEventListener('popstate', sync)
})
onUnmounted(() => window.removeEventListener('popstate', sync))
watch(() => route.hash, () => sync())
</script>

<template>
  <PresaleFrame>
    <header class="head">
      <p class="eyebrow">Предпродажный чекап</p>
      <h1>5 блоков диагностики</h1>
      <p>Нажмите «Открыть состав работ» в любой карточке, чтобы посмотреть детальный чек-лист проверки.</p>
    </header>
    <div class="grid">
      <article v-for="item in SCOPE" :key="item.id" class="card">
        <h2>{{ item.title }}</h2>
        <p>{{ item.goal }}</p>
        <ul>
          <li v-for="point in item.points" :key="point">{{ point }}</li>
        </ul>
        <button type="button" @click="show(item.id, true)">Открыть состав работ</button>
      </article>
    </div>

    <dialog ref="dialog" class="sheet" @cancel.prevent="close" @click.self="close">
      <div v-if="active" class="sheet-body">
        <div class="sheet-bar">
          <div class="tabs" role="tablist" aria-label="Направления">
            <button
              v-for="item in SCOPE"
              :key="item.id"
              type="button"
              role="tab"
              :aria-selected="item.id === active"
              :class="{ on: item.id === active }"
              @click="onTab(item.id)"
            >{{ item.title }}</button>
          </div>
          <button type="button" class="x" aria-label="Закрыть" @click="close">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div class="md" v-html="html" />
        <RouterLink class="cta" to="/apply#sell" @click="close">Оставить заявку на чекап</RouterLink>
      </div>
    </dialog>
  </PresaleFrame>
</template>

<style scoped>
.head { text-align: center; }
.eyebrow { margin: 0; letter-spacing: 0.12em; text-transform: uppercase; font-size: 13px; font-weight: 600; color: var(--light-quiet); }
h1 { margin: 10px 0; font-size: clamp(32px, 5vw, 48px); letter-spacing: -0.04em; }
.head p { margin: 0 auto; max-width: 36rem; color: var(--light-muted); }
.grid { margin-top: 28px; display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
.card {
  grid-column: span 2;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 16px;
}
.card:nth-child(4) { grid-column: 2 / span 2; }
.card:nth-child(5) { grid-column: 4 / span 2; }
.card h2 { margin: 0; font-size: 22px; letter-spacing: -0.02em; }
.card p, .card li { color: var(--light-muted); }
.card p { margin: 0; }
.card ul { margin: 0; padding-left: 18px; }
.card button, .cta {
  margin-top: auto;
  min-height: 44px;
  border-radius: 999px;
  border: 1px solid var(--light-ink);
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
}
.sheet {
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
.sheet::backdrop { background: rgba(20, 24, 16, 0.46); }
.sheet-body {
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  margin: 0 auto;
  background: var(--light-paper);
  border-radius: 20px;
  overflow: hidden;
}
.sheet-bar { display: flex; gap: 8px; align-items: flex-start; padding: 16px 16px 0; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.tabs button {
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
.tabs button.on { background: var(--light-ink); color: var(--light-on-ink); border-color: var(--light-ink); }
.x {
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  cursor: pointer;
}
.x svg {
  width: 36px;
  height: 36px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: butt;
}
.md { overflow: auto; padding: 8px 22px 12px; }
.md :deep(h2) { margin: 8px 0 8px; font-size: 28px; letter-spacing: -0.03em; }
.md :deep(h3) { margin: 18px 0 8px; font-size: 18px; }
.md :deep(p), .md :deep(li), .md :deep(td) { color: var(--light-muted); line-height: 1.5; }
.md :deep(blockquote) {
  margin: 8px 0 12px;
  padding-left: 12px;
  border-left: 2px solid var(--light-line);
}
.md :deep(table) { width: 100%; border-collapse: collapse; font-size: 14px; margin: 8px 0 16px; }
.md :deep(th), .md :deep(td) { border-bottom: 1px solid var(--light-line); padding: 8px 10px; text-align: left; vertical-align: top; }
.md :deep(th) { color: var(--light-ink); font-weight: 700; }
.cta { margin: 0 16px 16px; }
@media (max-width: 800px) {
  .grid { grid-template-columns: 1fr; }
  .card, .card:nth-child(4), .card:nth-child(5) { grid-column: auto; }
}
</style>
