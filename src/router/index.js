import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import CatalogView from '../views/CatalogView.vue'
import CatalogOverview from '../components/catalog/CatalogOverview.vue'
import CatalogEntityPage from '../components/catalog/CatalogEntityPage.vue'
import { getStoredAuth } from '../api/client'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: { template: '<div></div>' },
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/catalog',
      component: CatalogView,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'catalog-overview',
          component: CatalogOverview,
        },
        {
          path: ':entity(groups|teachers|rooms|disciplines)',
          name: 'catalog-entity',
          component: CatalogEntityPage,
          props: true,
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const hasSession = Boolean(getStoredAuth()?.accessToken)

  if (to.meta.requiresAuth && !hasSession) {
    return '/login'
  }

  if (to.name === 'login' && hasSession) {
    return '/'
  }

  return true
})

export default router
