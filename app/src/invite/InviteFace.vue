<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{ src: string; name?: string; size?: string; ring?: string }>(),
  { name: '', size: '56px', ring: '2px' },
)

const failed = ref(false)

watch(() => props.src, () => { failed.value = false })

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'А'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
})

function onError() {
  failed.value = true
}
</script>

<template>
  <span
    class="invite-face"
    :style="{
      width: size,
      height: size,
      boxShadow: `0 0 0 ${ring} var(--light-ink-deep)`,
    }"
    aria-hidden="true"
  >
    <img v-if="!failed" :src="src" alt="" loading="lazy" decoding="async" @error="onError" />
    <span v-else class="invite-face-fallback">{{ initials }}</span>
    <span v-if="!failed" class="invite-face-tint" />
  </span>
</template>

<style scoped>
.invite-face {
  position: relative;
  display: block;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  isolation: isolate;
  background: var(--light-track);
}
.invite-face img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 12%;
  transform: scale(1.75);
  filter: grayscale(1) contrast(1.08);
}
.invite-face-tint {
  position: absolute;
  inset: 0;
  background: var(--light-ink);
  mix-blend-mode: color;
  opacity: 0.85;
  pointer-events: none;
}
.invite-face-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 0.42em;
  font-weight: 700;
  letter-spacing: 0.02em;
}
</style>