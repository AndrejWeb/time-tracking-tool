import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../pages/auth/Login.vue'),
      meta: { guest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../pages/auth/Register.vue'),
      meta: { guest: true },
    },
    {
      path: '/',
      redirect: '/dashboard',
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../pages/Dashboard.vue'),
      meta: { auth: true },
    },
    {
      path: '/timer',
      name: 'timer',
      component: () => import('../pages/Timer.vue'),
      meta: { auth: true },
    },
    {
      path: '/time-entries',
      name: 'time-entries',
      component: () => import('../pages/time-entries/TimeEntriesList.vue'),
      meta: { auth: true },
    },
    {
      path: '/time-entries/new',
      name: 'time-entry-new',
      component: () => import('../pages/time-entries/TimeEntryForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/time-entries/:id/edit',
      name: 'time-entry-edit',
      component: () => import('../pages/time-entries/TimeEntryForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../pages/projects/ProjectsList.vue'),
      meta: { auth: true },
    },
    {
      path: '/projects/new',
      name: 'project-new',
      component: () => import('../pages/projects/ProjectForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: () => import('../pages/projects/ProjectDetail.vue'),
      meta: { auth: true },
    },
    {
      path: '/projects/:id/edit',
      name: 'project-edit',
      component: () => import('../pages/projects/ProjectForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/clients',
      name: 'clients',
      component: () => import('../pages/clients/ClientsList.vue'),
      meta: { auth: true },
    },
    {
      path: '/clients/new',
      name: 'client-new',
      component: () => import('../pages/clients/ClientForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/clients/:id',
      name: 'client-detail',
      component: () => import('../pages/clients/ClientDetail.vue'),
      meta: { auth: true },
    },
    {
      path: '/clients/:id/edit',
      name: 'client-edit',
      component: () => import('../pages/clients/ClientForm.vue'),
      meta: { auth: true },
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('../pages/reports/Reports.vue'),
      meta: { auth: true },
    },
    {
      path: '/timesheet',
      name: 'timesheet',
      component: () => import('../pages/reports/Timesheet.vue'),
      meta: { auth: true },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../pages/Settings.vue'),
      meta: { auth: true },
    },
  ],
});

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token');

  if (to.meta.auth && !token) {
    return next({ name: 'login', replace: true });
  }

  if (to.meta.guest && token) {
    return next({ name: 'dashboard', replace: true });
  }

  next();
});

export default router;
