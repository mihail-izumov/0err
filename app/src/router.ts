import { createRouter, createWebHistory } from 'vue-router'
import HomeScreen from './screens/HomeScreen.vue'
import DocScreen from './screens/DocScreen.vue'

const legal = () => import('./screens/LegalScreen.vue')

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeScreen },
    { path: '/apply', name: 'apply', component: () => import('./screens/ApplyScreen.vue') },
    { path: '/responses/:code/:doc', name: 'response', component: () => import('./screens/ResponseRequest.vue') },
    { path: '/responses/:code', redirect: (to) => `/responses/${String(to.params.code)}/request` },
    { path: '/requests/:code', redirect: (to) => `/responses/${String(to.params.code)}/request` },
    { path: '/my/request-PS793', redirect: '/responses/PS793/request' },
    { path: '/archive', name: 'archive', component: () => import('./screens/ArchiveScreen.vue') },
    { path: '/checkups/presale', name: 'presale', component: () => import('./screens/PresaleOverview.vue') },
    { path: '/checkups/presale/overview', redirect: '/checkups/presale' },
    { path: '/checkups/presale/scope', name: 'presale-scope', component: () => import('./screens/PresaleScope.vue') },
    { path: '/checkups/presale/legal/:slug', name: 'presale-legal', component: legal },
    { path: '/legal', name: 'legal-index', component: () => import('./screens/LegalIndex.vue') },
    { path: '/legal/:slug', name: 'legal', component: legal },
    { path: '/terms', redirect: (to) => ({ path: '/legal/terms', hash: to.hash }) },
    { path: '/confidentiality', redirect: (to) => ({ path: '/legal/confidentiality', hash: to.hash }) },
    { path: '/policy', redirect: (to) => ({ path: '/legal/policy', hash: to.hash }) },
    { path: '/consent', redirect: (to) => ({ path: '/legal/consent', hash: to.hash }) },
    { path: '/offer', redirect: (to) => ({ path: '/legal/offer', hash: to.hash }) },
    { path: '/sla', redirect: (to) => ({ path: '/legal/sla', hash: to.hash }) },
    { path: '/checkup', redirect: '/checkup/overview' },
    { path: '/radar', redirect: '/radar/overview' },
    { path: '/:section(checkup|radar)/:slug(.*)*', name: 'doc', component: DocScreen },
  ],
  scrollBehavior(to, _from, saved) {
    if (saved) return saved
    if (to.hash && (to.name === 'legal' || to.name === 'presale-legal' || to.name === 'presale-scope')) return false
    if (to.hash) return { el: to.hash, top: 72 }
    return { top: 0 }
  },
})
