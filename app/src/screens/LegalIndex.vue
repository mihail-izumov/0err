<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { DOCS } from '../presale/catalog'

onMounted(() => {
  document.title = 'Всё прозрачно. — Честная цифра'
})
</script>

<template>
  <PresaleFrame>
    <header class="head">
      <h1>Всё прозрачно.</h1>
    </header>
    <ul>
      <li v-for="doc in DOCS" :key="doc.slug">
        <RouterLink :to="`/legal/${doc.slug}`">
          <span>{{ doc.nav }}</span>
          <small>{{ doc.lead }}</small>
        </RouterLink>
      </li>
    </ul>
  </PresaleFrame>
</template>

<style scoped>
.head { text-align: center; margin-bottom: 28px; }
h1 {
  margin: 0;
  font-size: clamp(32px, 5vw, 48px);
  letter-spacing: -0.04em;
}
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
a {
  display: grid;
  gap: 4px;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: inherit;
  text-decoration: none;
}
a:hover { background: var(--light-plate); }
span { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
small { color: var(--light-muted); font-size: 15px; line-height: 1.45; }
</style>
