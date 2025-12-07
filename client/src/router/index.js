import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    name: 'archive',
    component: () => import('@/pages/MagazineList.vue')
  },
  {
    path: '/reader/:id',
    name: 'reader',
    component: () => import('@/pages/Reader.vue')
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/pages/AdminLogin.vue')
  },
  {
    path: '/admin',
    name: 'admin-dashboard',
    component: () => import('@/pages/AdminDashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/magazines',
    name: 'admin-magazines',
    component: () => import('@/pages/AdminMagazines.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/upload',
    name: 'admin-upload',
    component: () => import('@/pages/MagazineUpload.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('anatoliad_token');
  if (to.meta.requiresAuth && !token) {
    next({ path: '/admin/login', query: { redirect: to.fullPath } });
    return;
  }
  if (to.path === '/admin/login' && token) {
    next('/admin');
    return;
  }
  next();
});

export default router;
