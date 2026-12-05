<script setup lang="ts">
import { computed, reactive } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import { marked } from 'marked'
import source from '../content/deep-procedure.md?raw'
import { parseProcedure } from '../content/procedure'
import { rewriteLinks } from '../content/render'

const doc = parseProcedure(source)
const open = reactive(new Set<string>())
const items = computed(() => doc.groups.flatMap((group) => group.items))
const allOpen = computed(() => items.value.length > 0 && items.value.every((item) => open.has(item.id)))

function html(body: string): string {
  return rewriteLinks(marked.parse(body, { async: false }) as string)
}

function toggle(id: string) {
  if (open.has(id)) open.delete(id)
  else open.add(id)
}

function toggleAll() {
  if (allOpen.value) open.clear()
  else items.value.forEach((item) => open.add(item.id))
}
</script>

<template>
  <section class="procedure" aria-labelledby="procedure-title">
    <div class="bar">
      <h2 id="procedure-title">{{ doc.title }}</h2>
      <button type="button" @click="toggleAll">{{ allOpen ? 'Свернуть все' : 'Развернуть все' }}</button>
    </div>
    <div v-for="group in doc.groups" :key="group.title" class="group">
      <h3 class="group-title">{{ group.title }}</h3>
      <ol class="sections">
        <li v-for="item in group.items" :id="item.id" :key="item.id" :class="{ open: open.has(item.id) }">
          <h3>
            <button type="button" :aria-expanded="open.has(item.id)" @click="toggle(item.id)">
              <span>{{ item.title }}</span>
              <ChevronDown :size="20" aria-hidden="true" />
            </button>
          </h3>
          <div v-show="open.has(item.id)" class="body prose" v-html="html(item.body)" />
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.procedure { margin-top: 12px; }
.bar {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px 16px;
  flex-wrap: wrap;
  margin: 0 0 8px;
}
.bar h2,
.group-title {
  margin: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--dark-heading);
}
.bar h2 { font-size: 28px; }
.bar > button {
  border: 0;
  background: none;
  color: var(--dark-ink);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.group { margin-top: 22px; }
.group-title { margin: 0 0 12px; font-size: 20px; }
.sections { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.sections li {
  background: var(--dark-card);
  border: 1px solid var(--dark-hairline);
  border-radius: 16px;
}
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
.sections svg { transition: transform 0.2s ease; }
.body { padding: 4px 18px 18px; border-top: 1px solid var(--dark-hairline); }
.body :deep(.btn) {
  display: inline-block;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 16px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  border: none;
}
.body :deep(.btn-primary) {
  background: var(--dark-lime);
  color: var(--dark-lime-ink);
}
.body :deep(.btn-primary:hover) {
  background: var(--dark-lime-hot);
  color: var(--dark-lime-ink);
  text-decoration: none;
}
.body :deep(.start-button-container) { margin: 8px 0 0; }
@media (max-width: 800px) {
  .body { padding: 12px 16px 16px; }
}
</style>
