<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Transparent from './Transparent.vue'
import type { DocSlug } from './catalog'

defineProps<{ current?: DocSlug }>()

const route = useRoute()
const showTransparent = computed(() => !route.path.startsWith('/legal'))
</script>

<template>
  <div class="canvas">
    <main>
      <slot />
    </main>
    <Transparent v-if="showTransparent" :current="current" />
  </div>
</template>

<style scoped>
.canvas {
  background: var(--light-field);
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
}
main { width: min(1040px, calc(100% - 32px)); margin: 0 auto; padding: 28px 0 48px; }
</style>
