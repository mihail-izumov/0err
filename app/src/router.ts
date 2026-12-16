import { createRouter, createWebHistory } from 'vue-router'
import HomeScreen from './screens/HomeScreen.vue'
import DocScreen from './screens/DocScreen.vue'
import { pageScroll, rememberPageScroll, routerScroll } from './shared/page-scroll'
import StartScreen from './screens/StartScreen.vue'

const legal = () => import('./screens/LegalScreen.vue')

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeScreen },
    { path: '/pro', name: 'pro', component: () => import('./screens/ProScreen.vue') },
    { path: '/apply', name: 'apply', component: () => import('./screens/ApplyScreen.vue') },
    { path: '/apply2', name: 'apply2', component: () => import('./screens/ApplyLegacyScreen.vue') },
    {
      path: '/responses/:code/:doc',
      name: 'response',
      component: () => import('./screens/ResponseRequest.vue'),
      beforeEnter: (to) => {
        const doc = String(to.params.doc ?? '')
        if (!doc.toLowerCase().endsWith('.html')) return
        return {
          path: `/responses/${String(to.params.code)}/${doc.slice(0, -5)}`,
          hash: to.hash,
          query: to.query,
        }
      },
    },
    { path: '/responses/:code', redirect: (to) => `/responses/${String(to.params.code)}/request` },
    { path: '/requests/:code', redirect: (to) => `/responses/${String(to.params.code)}/request` },
    { path: '/my/request-PS793', redirect: '/responses/PS793/request' },
    { path: '/archive', name: 'archive', component: () => import('./screens/ArchiveScreen.vue') },
    { path: '/checkups/presale', name: 'presale', component: () => import('./screens/PresaleOverview.vue') },
    { path: '/checkups/presale/overview', redirect: '/checkups/presale' },
    { path: '/checkups/presale/scope', redirect: '/checkups/presale' },
    { path: '/checkups/presale/legal/:slug', name: 'presale-legal', component: legal },
    { path: '/legal', name: 'legal-index', component: () => import('./screens/LegalIndex.vue') },
    { path: '/legal/:slug', name: 'legal', component: legal },
    { path: '/terms', redirect: (to) => ({ path: '/legal/terms', hash: to.hash }) },
    { path: '/confidentiality', redirect: (to) => ({ path: '/legal/confidentiality', hash: to.hash }) },
    { path: '/policy', redirect: (to) => ({ path: '/legal/policy', hash: to.hash }) },
    { path: '/consent', redirect: (to) => ({ path: '/legal/consent', hash: to.hash }) },
    { path: '/offer', redirect: (to) => ({ path: '/legal/offer', hash: to.hash }) },
    { path: '/partner-offer', redirect: (to) => ({ path: '/legal/partner-offer', hash: to.hash }) },
    { path: '/sla', redirect: (to) => ({ path: '/legal/sla', hash: to.hash }) },
    { path: '/how-it-works', name: 'how', component: DocScreen },
    { path: '/checkup', redirect: '/how-it-works' },
    { path: '/checkup/overview', redirect: '/how-it-works' },
    { path: '/checkups/deep', name: 'checkup-deep', component: DocScreen },
    { path: '/checkups/invest', name: 'checkup-invest', component: () => import('./screens/InvestOverview.vue') },
    { path: '/checkups/invest/ubud', name: 'invest-case', component: () => import('./screens/InvestCaseScreen.vue') },
    { path: '/checkups/invest/vaffel', name: 'invest-case-vaffel', component: () => import('./screens/VaffelCaseScreen.vue') },
    { path: '/checkups/invest/optima-space', name: 'invest-case-optima', component: () => import('./screens/OptimaCaseScreen.vue') },
    { path: '/checkup/deep', redirect: '/checkups/deep' },
    { path: '/checkup/invest', redirect: '/checkups/invest' },
    { path: '/start', component: StartScreen, meta: { bare: true } },
    {
      path: '/optima-space/invest',
      name: 'optima-invest',
      component: () => import('./screens/OptimaSpaceInvestScreen.vue'),
    },
    { path: '/radar', redirect: '/radar/overview' },
    { path: '/:section(checkup|radar)/:slug(.*)*', name: 'doc', component: DocScreen },
  ],
  scrollBehavior(to, from, saved) {
    const spot = pageScroll({ name: to.name, hash: to.hash }, from.matched.length, saved)
    rememberPageScroll(spot)
    return routerScroll(spot)
  },
})
