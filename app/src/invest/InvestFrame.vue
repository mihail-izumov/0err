<script setup lang="ts">
import Transparent from '../presale/Transparent.vue'
</script>

<template>
  <div class="canvas">
    <main>
      <slot />
      <Transparent tone="dark" offer-title="Оферта чекапа инвестпроекта" />
    </main>
  </div>
</template>

<style scoped>
.canvas {
  background: var(--dark-canvas);
  color: var(--dark-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
}
main { width: min(1040px, calc(100% - 32px)); margin: 0 auto; padding: 28px 0 48px; }
</style>
