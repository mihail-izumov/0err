<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import CheckupApp from '../apply/checkup/CheckupApp.vue'
import '../apply/chrome.css'

let previous = ''

onMounted(() => {
  document.body.dataset.page = 'apply'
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
  <CheckupApp />
</template>
