<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { archivePages } from '../shared/archive'
</script>

<template>
  <main class="archive">
    <h1>Архив</h1>
    <p>Страницы вне меню. Адрес тот же.</p>
    <ul>
      <li v-for="page in archivePages" :key="page.to">
        <RouterLink :to="page.to">{{ page.text }}</RouterLink>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.archive {
  padding: 8px 28px 80px;
  max-width: 720px;
}
h1 {
  margin: 0 0 12px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 40px;
  font-weight: 500;
  letter-spacing: -0.03em;
}
p {
  margin: 0 0 20px;
  color: var(--dark-quiet);
  font-size: 17px;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
a {
  color: var(--dark-link);
  font-size: 18px;
  text-decoration: none;
}
a:hover {
  color: var(--dark-lime-hot);
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 800px) {
  .archive {
    padding: 20px 16px 64px;
  }
}
</style>
