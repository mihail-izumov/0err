<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{ still?: boolean; frame?: number }>(), {
  still: false,
  frame: 2,
})

// Кадры совпадают с materials/лого-честная-цифра/глифы-печати.html. Смысл — Р-10.
// Квадрат не в кадрах: верх, низ и бока стоят. Едет только внутренность.

const COLS = 4
const COL_W = 16
const IN_X = 16
const RIGHT = IN_X + COLS * COL_W
// Два скруглённых торца встык оставляют щель. Полоса, которая доходит до бока,
// заходит под него на два радиуса: снаружи квадрат не сдвигается.
const WELD = 2

const frames = [
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['.#.#', '##..', '..##', '#.#.', '.##.', '#..#', '.#.#', '..#.', '##.#', '#.##'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['#...', '##..', '###.', '##..', '#...', '...#', '..##', '.###', '..##', '...#'],
  },
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['#..#', '.#.#', '##.#', '..##', '#.#.', '.##.', '..#.', '#.##', '.#..', '##..'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['...#', '..##', '.###', '..##', '...#', '#...', '##..', '###.', '##..', '#...'],
  },
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['.##.', '#.#.', '..#.', '##..', '.#.#', '#..#', '.##.', '#.#.', '..##', '#.##'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['#...', '##..', '###.', '##..', '#...', '#...', '##..', '###.', '##..', '#...'],
  },
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['#.#.', '..##', '#..#', '.##.', '..#.', '#.##', '.#.#', '##..', '#.#.', '.##.'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['...#', '..##', '.###', '..##', '...#', '...#', '..##', '.###', '..##', '...#'],
  },
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['..#.', '#.##', '.#..', '##.#', '#.#.', '.##.', '..##', '#..#', '.#.#', '##..'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['#...', '#...', '##..', '##..', '###.', '.###', '..##', '..##', '...#', '...#'],
  },
  {
    role: 'code' as const,
    ms: 2000,
    rows: ['..##', '#.#.', '.##.', '#..#', '.#.#', '##.#', '..#.', '#.##', '.#..', '##..'],
  },
  {
    role: 'arrow' as const,
    ms: 1400,
    rows: ['###.', '##..', '##..', '#...', '#...', '...#', '...#', '..##', '..##', '.###'],
  },
]

const frameIndex = ref(props.still ? props.frame : 0)
const ready = ref(false)
const walls = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function slots(row: string): { x: number; w: number }[] {
  const holes = [...row].map((ch) => ch === '#')
  const runs: [number, number][] = []
  let i = 0
  while (i < COLS) {
    if (holes[i]) {
      i += 1
      continue
    }
    let j = i
    while (j < COLS && !holes[j]) j += 1
    runs.push([i, j])
    i = j
  }
  let picked: [number, number][]
  if (runs.length === 0) picked = [[0, 0], [0, 0], [0, 0]]
  else if (runs.length === 1) picked = [runs[0], [runs[0][1], runs[0][1]], [runs[0][1], runs[0][1]]]
  else if (runs.length === 2) picked = [runs[0], [runs[1][0], runs[1][0]], runs[1]]
  else picked = runs.slice(0, 3)
  return picked.map(([a, b]) => weld({ x: IN_X + a * COL_W, w: (b - a) * COL_W }))
}

function weld(seg: { x: number; w: number }): { x: number; w: number } {
  if (seg.w <= 0) return seg
  let x = seg.x
  let w = seg.w
  if (x === IN_X) {
    x -= WELD
    w += WELD
  }
  if (seg.x + seg.w === RIGHT) w += WELD
  return { x, w }
}

const layout = computed(() =>
  frames[frameIndex.value].rows.map((row, r) =>
    slots(row).map((seg) => ({ ...seg, y: 10 + r * 8 })),
  ),
)

let timer = 0
let step = 0

function tick(): void {
  const frame = frames[step]
  frameIndex.value = step
  const wait = frame.ms
  step = (step + 1) % frames.length
  timer = window.setTimeout(tick, wait)
}

function play(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  step = (frameIndex.value + 1) % frames.length
  timer = window.setTimeout(tick, frames[frameIndex.value].ms)
}

function hold(): void {
  window.clearTimeout(timer)
  frameIndex.value = props.frame
}

onMounted(() => {
  requestAnimationFrame(() => {
    ready.value = true
  })
  if (props.still) {
    hold()
    return
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  step = 1
  timer = window.setTimeout(tick, frames[0].ms)
})

watch(
  () => props.still,
  (still) => {
    if (still) hold()
    else play()
  },
)

watch(
  () => props.frame,
  (frame) => {
    if (props.still) frameIndex.value = frame
  },
)

onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <svg
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    :class="{ ready }"
  >
    <g fill="currentColor">
      <rect class="square" x="2" y="2" width="92" height="4" rx="1" />
      <rect class="square" x="2" y="90" width="92" height="4" rx="1" />
      <rect
        v-for="row in walls"
        :key="'l' + row"
        class="square"
        x="2"
        :y="2 + row * 8"
        width="14"
        height="4"
        rx="1"
      />
      <rect
        v-for="row in walls"
        :key="'r' + row"
        class="square"
        x="80"
        :y="2 + row * 8"
        width="14"
        height="4"
        rx="1"
      />
      <template v-for="(row, r) in layout" :key="'in' + r">
        <rect
          v-for="(seg, s) in row"
          :key="s"
          class="seg"
          height="4"
          rx="1"
          :style="{ transform: `translate(${seg.x}px, ${seg.y}px)`, width: `${seg.w}px` }"
        />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.square,
.seg {
  transition: none;
}
.ready .seg {
  transition:
    transform 0.48s cubic-bezier(0.22, 1, 0.36, 1),
    width 0.48s cubic-bezier(0.22, 1, 0.36, 1);
}
@media (prefers-reduced-motion: reduce) {
  .ready .seg {
    transition: none;
  }
}
</style>
