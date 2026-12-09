<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { DOCS, REVISION, TLDR, isDocSlug, type DocSlug } from '../presale/catalog'
import { renderMarkdown } from '../presale/parse'
import { PARSED } from '../presale/sources'

const route = useRoute()
const router = useRouter()
const open = reactive(new Set<string>())
const hit = ref('')
const mounted = ref(false)

const slug = computed(() => {
  const value = String(route.params.slug ?? '')
  return isDocSlug(value) ? value : null
})
const meta = computed(() => DOCS.find((doc) => doc.slug === slug.value) ?? null)
const parsed = computed(() => (slug.value ? PARSED[slug.value] : null))
const sections = computed(() => parsed.value?.sections ?? [])
const allOpen = computed(() => sections.value.length > 0 && sections.value.every((section) => open.has(section.id)))
const index = computed(() => DOCS.findIndex((doc) => doc.slug === slug.value))
const prev = computed(() => (index.value > 0 ? DOCS[index.value - 1] : null))
const next = computed(() => (index.value >= 0 && index.value < DOCS.length - 1 ? DOCS[index.value + 1] : null))

const prefix = computed(() => (route.path.startsWith('/checkups/presale/legal') ? '/checkups/presale/legal' : '/legal'))
const cards = computed(() => (slug.value ? TLDR[slug.value] : []))

function href(doc: DocSlug): string {
  return `${prefix.value}/${doc}`
}

function go(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  if (isDocSlug(value)) router.push(href(value))
}

const switchRows = [DOCS.slice(0, 4), DOCS.slice(4)]

function toggle(id: string) {
  if (open.has(id)) open.delete(id)
  else {
    open.add(id)
    history.replaceState(null, '', `#${id}`)
    hit.value = id
  }
}

function toggleAll() {
  if (allOpen.value) open.clear()
  else sections.value.forEach((section) => open.add(section.id))
}

function sectionFor(id: string) {
  return sections.value.find((section) => section.id === id)
    ?? sections.value.find((section) => section.body.includes(`id="${id}"`))
}

function reveal() {
  const id = decodeURIComponent(route.hash.replace(/^#/, ''))
  const section = id ? sectionFor(id) : undefined
  if (!section) return
  open.add(section.id)
  hit.value = section.id
  nextTick(() => (document.getElementById(id) ?? document.getElementById(section.id))?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

onMounted(() => {
  mounted.value = true
  reveal()
})
watch(slug, () => {
  open.clear()
  hit.value = ''
  if (meta.value) document.title = `${meta.value.title} — Честная цифра`
  if (mounted.value) nextTick(() => reveal())
}, { immediate: true })
watch(() => route.hash, () => {
  if (mounted.value) reveal()
})
</script>

<template>
  <PresaleFrame :current="slug ?? undefined">
    <p v-if="!meta" class="missing">Такого документа нет. Выберите один из документов в переключателе ниже.</p>
    <template v-else>
      <label class="pick">
        <span class="sr">Документ</span>
        <select :value="slug ?? ''" aria-label="Документ" @change="go">
          <option v-for="doc in DOCS" :key="doc.slug" :value="doc.slug">{{ doc.nav }}</option>
        </select>
        <ChevronDown class="pick-chev" :size="20" aria-hidden="true" />
      </label>
      <nav class="switch" aria-label="Документы">
        <div v-for="(row, rowIndex) in switchRows" :key="rowIndex" class="switch-row">
          <RouterLink
            v-for="doc in row"
            :key="doc.slug"
            :to="href(doc.slug)"
            :class="{ on: doc.slug === slug }"
            :aria-current="doc.slug === slug ? 'page' : undefined"
          >{{ doc.nav }}</RouterLink>
        </div>
      </nav>
      <header class="head">
        <h1>{{ meta.title }}</h1>
        <p class="lead">{{ meta.lead }}</p>
        <p class="meta">Редакция от {{ REVISION }}</p>
      </header>

      <section class="tldr" aria-labelledby="tldr-h">
        <h2 id="tldr-h">Главное за минуту</h2>
        <ul>
          <li v-for="card in cards" :key="card.title">
            <h3>{{ card.title }}</h3>
            <p>{{ card.text }}</p>
          </li>
        </ul>
      </section>

      <div v-if="parsed?.preamble" class="pre" v-html="renderMarkdown(parsed.preamble)" />

      <div class="bar">
        <h2>Подробно</h2>
        <button type="button" @click="toggleAll">{{ allOpen ? 'Свернуть все' : 'Развернуть все' }}</button>
      </div>
      <ol class="sections">
        <li v-for="section in sections" :id="section.id" :key="section.id" :class="{ open: open.has(section.id), hit: hit === section.id }">
          <h3>
            <button type="button" :aria-expanded="open.has(section.id)" @click="toggle(section.id)">
              <span>{{ section.title }}</span>
              <ChevronDown :size="20" aria-hidden="true" />
            </button>
          </h3>
          <div v-show="open.has(section.id)" class="body" v-html="renderMarkdown(section.body)" />
        </li>
      </ol>

      <nav class="pager" aria-label="Другие документы">
        <RouterLink v-if="prev" class="step" :to="href(prev.slug)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12l7 7" /></svg>
          <span>{{ prev.nav }}</span>
        </RouterLink>
        <span v-else />
        <RouterLink v-if="next" class="step" :to="href(next.slug)">
          <span>{{ next.nav }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </RouterLink>
      </nav>
    </template>
  </PresaleFrame>
</template>

<style scoped>
.missing { text-align: center; font-size: 18px; }
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
.pick { display: none; }
.switch {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: 0 auto 28px;
}
.switch-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.switch a {
  display: inline-flex;
  width: max-content;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-muted);
  text-decoration: none;
  font-weight: 600;
  font-size: 15px;
}
.switch a.on { background: var(--light-ink); border-color: var(--light-ink); color: var(--light-on-ink); }
.head { text-align: center; margin-bottom: 28px; }
h1 { margin: 0 0 12px; font-size: clamp(32px, 5vw, 48px); letter-spacing: -0.04em; line-height: 1.05; }
.lead { margin: 0 auto; max-width: 38rem; font-size: 18px; line-height: 1.5; color: var(--light-muted); }
.meta { margin: 12px 0 0; color: var(--light-quiet); font-size: 14px; }
.tldr, .sections li, .pre {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 16px;
}
.tldr { padding: 22px; }
.tldr h2, .bar h2 { margin: 0 0 14px; font-size: 20px; }
.tldr ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.tldr li { padding: 14px; border-radius: 12px; background: var(--light-field); }
.tldr h3 { margin: 0 0 4px; font-size: 16px; }
.tldr p { margin: 0; color: var(--light-muted); font-size: 14px; line-height: 1.45; }
.pre { margin-top: 16px; padding: 18px 20px; }
.pre :deep(p) { margin: 0 0 12px; line-height: 1.6; color: var(--light-muted); }
.pre :deep(a),
.body :deep(a),
.tldr :deep(a) {
  color: var(--light-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.pre :deep(a:visited),
.body :deep(a:visited),
.tldr :deep(a:visited) { color: var(--light-ink); }
.pre :deep(hr),
.body :deep(hr) { display: none; }
.bar { display: flex; justify-content: space-between; align-items: center; margin: 28px 0 12px; }
.bar h2 { margin: 0; letter-spacing: 0.08em; text-transform: uppercase; font-size: 13px; color: var(--light-quiet); }
.bar button { border: 0; background: none; color: var(--light-ink); font: inherit; font-weight: 700; cursor: pointer; }
.sections { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.sections li { scroll-margin-top: 84px; }
.sections li.hit { background: var(--light-plate); border-color: var(--light-ink); }
.sections h3 { margin: 0; }
.sections button {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 20px;
  gap: 10px;
  align-items: center;
  min-height: 58px;
  padding: 12px 16px;
  border: 0;
  background: none;
  text-align: left;
  font: inherit;
  font-weight: 600;
  font-size: 17px;
  color: inherit;
  cursor: pointer;
}
.sections li.open svg { transform: rotate(180deg); }
.body { padding: 4px 18px 18px; border-top: 1px solid var(--light-line); }
.body :deep(p), .body :deep(li) { color: var(--light-muted); line-height: 1.6; }
.body :deep(h4) { margin: 16px 0 8px; }
.pager { display: flex; justify-content: space-between; gap: 16px; margin-top: 28px; }
.step {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}
.step span { text-decoration: underline; text-underline-offset: 3px; }
.step svg { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 800px) {
  .switch { display: none; }
  .pick {
    display: block;
    position: relative;
    width: 100%;
    margin: 0 0 28px;
  }
  .pick select {
    width: 100%;
    min-height: 48px;
    padding: 0 44px 0 16px;
    border: 1px solid var(--light-line);
    border-radius: 999px;
    background: var(--light-paper);
    color: var(--light-ink);
    font: inherit;
    font-weight: 600;
    appearance: none;
  }
  .pick-chev {
    position: absolute;
    top: 14px;
    right: 16px;
    pointer-events: none;
    color: var(--light-ink);
  }
  .tldr ul { grid-template-columns: 1fr; }
  .body { padding: 12px 16px 16px; }
}
</style>
