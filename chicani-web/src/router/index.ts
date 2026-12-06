// [SECCIÓN] Enrutador principal con carga diferida y guards de autenticación
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { title: 'Chicani · Espacio Natural' } },
    { path: '/nosotros', name: 'nosotros', component: () => import('@/views/AboutView.vue'), meta: { title: 'Nosotros · Chicani' } },
    { path: '/actividades', name: 'actividades', component: () => import('@/views/ActivitiesView.vue'), meta: { title: 'Actividades · Chicani' } },
    { path: '/como-llegar', name: 'como-llegar', component: () => import('@/views/RouteMapView.vue'), meta: { title: 'Cómo llegar · Chicani' } },
    { path: '/como-llegar/:slug', name: 'como-llegar-ruta', component: () => import('@/views/RouteMapView.vue'), meta: { title: 'Cómo llegar · Chicani' } },
    { path: '/eventos/:id', name: 'evento-detalle', component: () => import('@/views/EventDetailView.vue'), meta: { title: 'Evento · Chicani' } },
    { path: '/eventos/:id/inscribirme', name: 'evento-checkout', component: () => import('@/views/CheckoutView.vue'), meta: { title: 'Inscribirme · Chicani' } },
    { path: '/eventos/:id/que-llevar', name: 'evento-que-llevar', component: () => import('@/views/WhatToBringView.vue'), meta: { title: 'Qué llevar · Chicani' } },
    { path: '/noticias', name: 'noticias', component: () => import('@/views/NewsView.vue'), meta: { title: 'Noticias · Chicani' } },
    { path: '/noticias/:id', name: 'noticia-detalle', component: () => import('@/views/NewsDetailView.vue'), meta: { title: 'Noticia · Chicani' } },
    { path: '/contacto', name: 'contacto', component: () => import('@/views/ContactView.vue'), meta: { title: 'Contáctanos · Chicani' } },
    { path: '/faq', name: 'faq', component: () => import('@/views/FaqView.vue'), meta: { title: 'Preguntas Frecuentes · Chicani' } },
    { path: '/darme-de-baja', name: 'baja', component: () => import('@/views/UnsubscribeView.vue'), meta: { title: 'Darme de baja · Chicani' } },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Ingresar · Chicani' } },
    { path: '/perfil', name: 'perfil', component: () => import('@/views/ProfileView.vue'), meta: { title: 'Mi Perfil · Chicani', requiresAuth: true } },
    { path: '/admin', name: 'admin', component: () => import('@/views/AdminView.vue'), meta: { title: 'Panel Admin · Chicani', requiresAuth: true, requiresEditor: true } },
  ],
});

router.beforeEach((to) => {
  if (to.meta.title) {
    document.title = String(to.meta.title);
  }
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated && !authStore.loading) {
    return '/login';
  }
  if (to.meta.requiresEditor && !authStore.isEditor && !authStore.loading) {
    return '/';
  }
});

export default router;
