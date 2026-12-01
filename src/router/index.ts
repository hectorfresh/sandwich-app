import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/connexion' },
  {
    path: '/connexion',
    component: () => import('@/views/ConnexionPage.vue')
  },
  {
    path: '/tabs',
    component: () => import('@/views/TabsPage.vue'),
    children: [
      { path: '', redirect: 'carte' },
      {
        path: 'carte',
        component: () => import('@/views/CartePage.vue')
      },
      {
        path: 'carte/:id',
        component: () => import('@/views/DetailPage.vue')
      },
      {
        path: 'favoris',
        component: () => import('@/views/FavorisPage.vue')
      },
      {
        path: 'profil',
        component: () => import('@/views/ProfilPage.vue')
      }
    ]
  },
  {
    path: '/nouveau',
    component: () => import('@/views/FormulairePage.vue')
  },
  {
    path: '/modifier/:id',
    component: () => import('@/views/FormulairePage.vue'),
    props: true
  },
  {
    path: '/notifications',
    component: () => import('@/views/NotificationsPage.vue')
  },
  { path: '/:pathMatch(.*)*', redirect: '/connexion' }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

export default router
