// [SECCIÓN] Store de autenticación (Pinia)
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, cerrarSesionFirebase } from '@/services/firebase';
import { apiFetch } from '@/services/api';
import type { Usuario } from '@/types/models';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<Usuario | null>(null);
  const loading = ref(true);
  const syncError = ref('');

  const isAuthenticated = computed(() => !!user.value);
  const isEditor = computed(() => user.value?.rol === 'editor' || user.value?.rol === 'admin');
  const isAdmin = computed(() => user.value?.rol === 'admin');

  // [LÓGICA] Sincronizar sesión de Firebase con SQLite
  async function syncUser() {
    syncError.value = '';
    if (!auth.currentUser) {
      user.value = null;
      return;
    }
    try {
      const res = await apiFetch<{ user: Usuario }>('/api/auth/sync', { method: 'POST' });
      user.value = res.user;
    } catch (e: any) {
      syncError.value = e.message || 'Error al sincronizar usuario con la API';
      throw e;
    }
  }

  function initAuthListener() {
    if (import.meta.env.VITE_DEV_ADMIN_BYPASS === 'true') {
      user.value = {
        id: 1,
        firebase_uid: 'seed-admin-uid',
        email: 'xophera@gmail.com',
        nombre: 'Administrador Chicani (Prueba)',
        avatar: null,
        proveedor: 'google',
        rol: 'admin',
        suscrito_newsletter: 1,
        fecha_ingreso: new Date().toISOString(),
      };
      loading.value = false;
      return;
    }

    onAuthStateChanged(auth, async (fbUser) => {
      loading.value = true;
      if (fbUser) {
        await syncUser();
      } else {
        user.value = null;
      }
      loading.value = false;
    });
  }

  async function logout() {
    await cerrarSesionFirebase();
    user.value = null;
  }

  return { user, loading, syncError, isAuthenticated, isEditor, isAdmin, syncUser, initAuthListener, logout };
});
