<script setup lang="ts">
import HomeReadout from '../components/HomeReadout.vue'
</script>

<template>
  <main class="home">
    <header class="lead">
      <h1>Риски под контролем.</h1>
    </header>
    <HomeReadout />
  </main>
</template>

<style scoped>
.home {
  flex: 1;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 8px 16px 12px;
  background: var(--light-field);
  min-height: 0;
  box-sizing: border-box;
}
.lead {
  width: 100%;
  min-width: 0;
  text-align: center;
  margin: 0 0 2px;
}
.lead h1 {
  margin: 0 auto;
  max-width: calc(100vw - 48px);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 700;
  font-size: clamp(48px, 9vw, 80px);
  letter-spacing: -0.03em;
  line-height: 0.95;
  text-wrap: balance;
  color: var(--light-ink);
}
@media (max-width: 640px) {
  .lead h1 {
    max-width: 100%;
    font-size: 40px;
  }
}
</style>
