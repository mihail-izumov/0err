import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { pageScroll } from './shared/page-scroll'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('./screens/HomeScreen.vue') },
  { path: '/start', name: 'start', component: () => import('./screens/StartScreen.vue'), meta: { bare: true } },
  { path: '/checkups/presale', name: 'presale', component: () => import('./screens/PresaleScreen.vue') },
  { path: '/checkups/deep', name: 'deep', component: () => import('./screens/DeepScreen.vue') },
  { path: '/checkups/invest', name: 'invest', component: () => import('./screens/InvestScreen.vue') },
  { path: '/checkups/invest/optima-space', name: 'optima-case', component: () => import('./screens/OptimaCaseScreen.vue') },
  { path: '/checkups/invest/ubud-villas', name: 'invest-case', component: () => import('./screens/InvestCaseScreen.vue') },
  { path: '/checkups/invest/vaffel', name: 'vaffel-case', component: () => import('./screens/VaffelCaseScreen.vue') },
  { path: '/optima-space/invest', name: 'optima-calculator', component: () => import('./screens/OptimaCalculatorScreen.vue') },
  { path: '/optima-space/invest/case', redirect: '/checkups/invest/optima-space' },
  { path: '/checkups/invest/case', redirect: '/checkups/invest/ubud-villas' },
  { path: '/checkups/invest/vaffel/case', redirect: '/checkups/invest/vaffel' },
  { path: '/pro', name: 'pro', component: () => import('./screens/ProScreen.vue') },
  { path: '/checkup/roadmap', name: 'roadmap', component: () => import('./screens/RoadmapScreen.vue') },
  { path: '/checkup/prep', name: 'prep', component: () => import('./screens/PrepScreen.vue') },
  { path: '/checkup/checklist', name: 'checklist', component: () => import('./screens/ChecklistScreen.vue') },
  { path: '/checkup/guarantees', name: 'guarantees', component: () => import('./screens/GuaranteesScreen.vue') },
  { path: '/legal/terms', name: 'terms', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'terms' } },
  { path: '/legal/nda', name: 'nda', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'nda' } },
  { path: '/legal/privacy', name: 'privacy', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'privacy' } },
  { path: '/legal/consent', name: 'consent', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'consent' } },
  { path: '/legal/offer-invest', name: 'offer-invest', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'offer-invest' } },
  { path: '/legal/agency-offer', name: 'agency-offer', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'agency-offer' } },
  { path: '/legal/sla', name: 'sla', component: () => import('./screens/LegalDocScreen.vue'), meta: { doc: 'sla' } },
  { path: '/apply', name: 'apply', component: () => import('./screens/ApplyScreen.vue'), meta: { bare: true } },
  { path: '/reels/dashboards', name: 'reels-dashboards', component: () => import('./screens/ReelsDashboardsScreen.vue'), meta: { bare: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export function makeRouter() {
  return createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior: (to, _from, saved) => pageScroll({ name: to.name, hash: to.hash, saved }),
  })
}
