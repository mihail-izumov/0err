import { createRouter, createWebHistory } from 'vue-router'
import HomeScreen from './screens/HomeScreen.vue'
import DocScreen from './screens/DocScreen.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeScreen },
    { path: '/apply', name: 'apply', component: () => import('./screens/ApplyScreen.vue') },
    { path: '/archive', name: 'archive', component: () => import('./screens/ArchiveScreen.vue') },
    { path: '/checkup', redirect: '/checkup/overview' },
    { path: '/radar', redirect: '/radar/overview' },
    { path: '/:section(checkup|radar)/:slug(.*)*', name: 'doc', component: DocScreen },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
