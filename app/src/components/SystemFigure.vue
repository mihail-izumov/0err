<script setup lang="ts">
import { computed } from 'vue'
import type { SystemArt } from '../content/system'
import { loopArt } from './system/loop'

const props = defineProps<{ kind: SystemArt }>()

const loop = computed(() =>
  props.kind === 'track' || props.kind === 'focus' ? loopArt(props.kind) : null,
)

const HONEST =
  'M331 507 H387 A43 43 0 1 0 387 421 A22 22 0 0 1 365 399 V393 H369 A2 2 0 0 0 371 391 V381 A2 2 0 0 0 369 379 H365 V367 H369 A2 2 0 0 0 371 365 V355 A2 2 0 0 0 369 353 H365 L365 220 A3 3 0 0 1 368 217 L377 217 A3 3 0 0 0 380 214 A3 3 0 0 1 383 211 L391 211 A3 3 0 0 1 394 214 L394 218 A3 3 0 0 0 397 221 L404 221 A3 3 0 0 0 407 218 L407 209 A3 3 0 0 0 404 206 L401 206 A3 3 0 0 1 398 203 L398 199 A3 3 0 0 1 401 196 L404 196 A3 3 0 0 0 407 193 L407 184 A3 3 0 0 0 404 181 L397 181 A3 3 0 0 0 394 184 L394 190 A3 3 0 0 1 391 193 L383 193 A3 3 0 0 1 380 190 A3 3 0 0 0 377 187 L368 187 A3 3 0 0 1 365 184 L365 176 H369 A2 2 0 0 0 371 174 V168 A2 2 0 0 0 369 166 H349 A2 2 0 0 0 347 168 V174 A2 2 0 0 0 349 176 H353 V353 H349 A2 2 0 0 0 347 355 V365 A2 2 0 0 0 349 367 H353 V379 H349 A2 2 0 0 0 347 381 V391 A2 2 0 0 0 349 393 H353 V399 A22 22 0 0 1 331 421 A43 43 0 1 0 331 507 Z'
</script>

<template>
  <svg
    v-if="kind === 'honest'"
    class="draw key"
    viewBox="-176 -67 353 154"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      transform="rotate(90) scale(-1 1) translate(-369 -336.5)"
      :d="HONEST"
    />
  </svg>
  <img
    v-else-if="kind === 'aktiv'"
    class="draw aktiv"
    src="/brand/system/aktiv-mark.png"
    alt=""
  />
  <span v-else-if="kind === 'fun'" class="ink fun" aria-hidden="true" />
  <span v-else-if="kind === 'bugfix'" class="ink bugfix" aria-hidden="true" />
  <span v-else-if="kind === 'ultra'" class="ink ultra" aria-hidden="true" />
  <svg
    v-else-if="kind === 'modul'"
    class="draw modul"
    viewBox="0 0 433 173"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M157.152,128.377L204.6,1.998L346.009,2.338C392.579,2.338 430.311,40.07 430.311,86.639C430.311,133.124 392.579,170.856 346.009,170.856L211.993,170.856L228.395,128.365L346.009,128.365C369.124,128.365 387.82,109.669 387.82,86.639C387.82,63.525 369.124,44.829 346.009,44.829L234.938,44.744L187.604,170.856L169.337,170.856L169.337,170.869L86.306,170.856C39.736,170.856 2.004,133.124 2.004,86.639C2.004,40.07 39.736,2.338 86.306,2.338L180.04,2.338L163.554,44.829L86.306,44.829C63.191,44.829 44.495,63.525 44.495,86.639C44.495,109.669 63.191,128.365 86.306,128.365L157.152,128.377Z"
    />
  </svg>
  <svg
    v-else-if="loop"
    class="draw loop"
    :viewBox="loop.viewBox"
    aria-hidden="true"
  >
    <path
      :d="loop.d"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
      :stroke-dasharray="loop.dashed ? '4 4' : undefined"
    />
    <path :d="loop.planeD" fill="currentColor" :transform="loop.plane" />
  </svg>
</template>

<style scoped>
.draw {
  display: block;
  width: auto;
  max-width: 100%;
  height: 72px;
  margin: 0 auto;
  color: inherit;
}
.draw.key {
  height: 56px;
}
.draw.modul {
  height: 56px;
}
.draw.aktiv {
  height: 88px;
  object-fit: contain;
}
.ink {
  display: block;
  width: 100%;
  height: 64px;
  background: currentColor;
  mask-repeat: no-repeat;
  mask-position: center;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  -webkit-mask-size: contain;
}
.ink.fun {
  mask-image: url('/brand/system/fun-mark.svg');
  -webkit-mask-image: url('/brand/system/fun-mark.svg');
}
.ink.bugfix {
  height: 48px;
  mask-image: url('/brand/system/bugfix-mark.svg');
  -webkit-mask-image: url('/brand/system/bugfix-mark.svg');
}
.ink.ultra {
  mask-image: url('/brand/system/ultra-mark.svg');
  -webkit-mask-image: url('/brand/system/ultra-mark.svg');
}
</style>
