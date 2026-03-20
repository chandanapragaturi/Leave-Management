import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue'),
    meta: { guest: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/apply',
    name: 'ApplyLeave',
    component: () => import('../views/ApplyLeaveView.vue'),
    meta: { requiresAuth: true, role: 'employee' }
  },
  {
    path: '/my-leaves',
    name: 'MyLeaves',
    component: () => import('../views/MyLeavesView.vue'),
    meta: { requiresAuth: true, role: 'employee' }
  },
  {
    path: '/manage',
    name: 'ManageLeaves',
    component: () => import('../views/ManageLeavesView.vue'),
    meta: { requiresAuth: true, role: 'employer' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next('/login')
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return next('/dashboard')
  }

  if (to.meta.role && auth.user?.role !== to.meta.role) {
    return next('/dashboard')
  }

  next()
})

export default router
