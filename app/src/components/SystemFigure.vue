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
    viewBox="33.87 163.51 432.31 172.86"
    aria-hidden="true"
  >
    <g transform="matrix(0.849815,0,0,0.849809,-23189.4,-10853.2)">
      <path
        fill="currentColor"
        fill-rule="evenodd"
        d="M27734.6,13016.5L27603.9,13016.4L27548.2,13164.8L27493.6,13164.8L27568.2,12966.1L27734.6,12966.5C27789.4,12966.5 27833.8,13010.9 27833.8,13065.7C27833.8,13120.4 27789.4,13164.8 27734.6,13164.8L27576.9,13164.8L27596.2,13114.8L27734.6,13114.8C27761.8,13114.8 27783.8,13092.8 27783.8,13065.7C27783.8,13038.5 27761.8,13016.5 27734.6,13016.5ZM27539.3,12966.5L27519.9,13016.5L27429,13016.5C27401.8,13016.5 27379.8,13038.5 27379.8,13065.7C27379.8,13092.8 27401.8,13114.8 27429,13114.8L27481.8,13114.8L27462.5,13164.8L27429,13164.8C27374.2,13164.8 27329.8,13120.4 27329.8,13065.7C27329.8,13010.9 27374.2,12966.5 27429,12966.5L27539.3,12966.5Z"
      />
    </g>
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
