import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { startVisualViewport } from './composables/useVisualViewport'
import './styles/main.css'

createApp(App).use(router).mount('#app')
startVisualViewport()

if (import.meta.env.MODE === 'production' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
  })
}
