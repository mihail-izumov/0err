<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import IntakeApp from '../apply/intake/IntakeApp.vue'

let previous = ''

onMounted(() => {
  document.body.dataset.page = 'intake'
  const meta = document.querySelector('meta[name="theme-color"]')
  previous = meta?.getAttribute('content') || ''
  const field = getComputedStyle(document.documentElement).getPropertyValue('--light-field').trim()
  if (field) meta?.setAttribute('content', field)
})

onUnmounted(() => {
  delete document.body.dataset.page
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta && previous) meta.setAttribute('content', previous)
})
</script>

<template>
  <IntakeApp />
</template>
