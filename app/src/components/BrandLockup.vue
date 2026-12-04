<script setup lang="ts">
import { RouterLink } from 'vue-router'
import HonestMark from './HonestMark.vue'

withDefaults(defineProps<{ compact?: boolean; still?: boolean }>(), { compact: false, still: false })
</script>

<template>
  <RouterLink class="lockup" :class="{ compact }" to="/" aria-label="Честная цифра, на главную">
    <HonestMark class="mark" :still="still" />
    <span class="stack">
      <span class="line">честная</span>
      <span class="line">цифра</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.lockup {
  display: inline-flex;
  align-items: center;
  gap: 15px;
  color: inherit;
  text-decoration: none;
  min-width: 0;
}
.mark {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
}
.compact .mark {
  width: 32px;
  height: 32px;
}
.stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.line {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 0.92;
  letter-spacing: 0.01em;
  color: inherit;
}
.compact .line {
  font-size: 16px;
}
</style>
