<script setup lang="ts">
import { ChevronRight, ClipboardCheck, ListChecks } from 'lucide-vue-next'
import { computed } from 'vue'
import { COUNTERS } from '../data/runscaleCounters.js'
import { nonstopFaces } from './nonstop'

const faces = computed(() => nonstopFaces(COUNTERS.items))
</script>

<template>
  <section v-if="faces" class="nonstop" aria-labelledby="nonstop-title">
    <h2 id="nonstop-title">Чекапы нон-стоп</h2>
    <div class="tiles">
      <article class="tile">
        <span class="tile-top">
          <span class="tile-name">{{ faces.checkups.title }}</span>
          <ChevronRight class="tile-go" :size="16" :stroke-width="2" aria-hidden="true" />
        </span>
        <span class="tile-num">{{ faces.checkups.value }}</span>
        <span class="tile-foot">
          <span class="tile-ico" aria-hidden="true"><ClipboardCheck :size="14" :stroke-width="2.2" /></span>
          <span><b>{{ faces.checkups.footValue }}</b> {{ faces.checkups.footWord }}</span>
        </span>
      </article>
      <article class="tile">
        <span class="tile-top">
          <span class="tile-name">{{ faces.reviews.title }}</span>
          <ChevronRight class="tile-go" :size="16" :stroke-width="2" aria-hidden="true" />
        </span>
        <span class="tile-num">{{ faces.reviews.value }}</span>
        <span class="tile-foot">
          <span class="tile-ico" aria-hidden="true"><ListChecks :size="14" :stroke-width="2.2" /></span>
          <span><b>{{ faces.reviews.footValue }}</b> {{ faces.reviews.footWord }}</span>
        </span>
      </article>
    </div>
  </section>
</template>

<style scoped>
.nonstop {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 16px 36px;
  box-sizing: border-box;
  color: var(--light-ink);
}
.nonstop h2 {
  margin: 0 0 26px;
  text-align: center;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.tile {
  display: flex;
  min-height: 9rem;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  border-radius: 16px;
  background: #2e2e2e;
  color: #f2f2f2;
}
.tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tile-name {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #a8a8a8;
}
.tile-go { color: #a8a8a8; flex: none; }
.tile-num {
  margin-top: 4px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.tile-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  min-height: 24px;
  font-size: 12px;
  color: #c4c4c4;
}
.tile-foot b {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #f2f2f2;
}
.tile-ico {
  display: flex;
  width: 24px;
  height: 24px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #383838;
  color: #6aa5ff;
}
</style>
