import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DetailView from '../views/DetailView.vue'
import FormView from '../views/FormView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/sandwich/:id', name: 'detail', component: DetailView, props: true },
    { path: '/new', name: 'new', component: FormView },
    { path: '/edit/:id', name: 'edit', component: FormView, props: true }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router