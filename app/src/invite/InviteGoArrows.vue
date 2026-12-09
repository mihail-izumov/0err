<script setup lang="ts">
const GO = [
  { x: 0, rest: 0.28, peak: 0.55 },
  { x: 24, rest: 0.5, peak: 0.8 },
  { x: 48, rest: 0.78, peak: 1 },
]
const goPoints = (x: number) => `${x},0 ${x + 18},0 ${x + 52},56 ${x + 18},112 ${x},112 ${x + 34},56`
</script>

<template>
  <svg class="invite-go" viewBox="0 0 106 112" aria-hidden="true">
    <polygon
      v-for="(g, i) in GO"
      :key="i"
      :points="goPoints(g.x)"
      :style="{ '--rest': g.rest, '--peak': g.peak, '--i': i }"
    />
  </svg>
</template>

<style scoped>
.invite-go {
  flex: none;
  height: 0.8em;
  width: calc(0.8em * 106 / 112);
  fill: currentColor;
  overflow: visible;
}
.invite-go polygon {
  opacity: var(--rest);
  animation: invite-go 1.6s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.2s);
}
@keyframes invite-go {
  0%, 100% { opacity: var(--rest); transform: translateX(0); }
  35% { opacity: var(--peak); transform: translateX(10px); }
}
@media (prefers-reduced-motion: reduce) {
  .invite-go polygon { animation: none; }
}
</style>