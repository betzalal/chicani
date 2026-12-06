// [SECCIÓN] Lógica de Perfil de usuario
import { defineComponent, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { useAuthStore } from '@/stores/auth.store';
import { apiFetch } from '@/services/api';

export default defineComponent({
  name: 'ProfileView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const authStore = useAuthStore();
    const router = useRouter();
    const misEventos = ref<any[]>([]);
    const misRatings = ref<any[]>([]);

    onMounted(async () => {
      try {
        const res = await apiFetch<{ misEventos: any[]; misRatings: any[] }>('/api/me');
        misEventos.value = res.misEventos;
        misRatings.value = res.misRatings;
      } catch {
        // manejado por guard
      }
    });

    async function salir() {
      await authStore.logout();
      router.push('/');
    }

    return { authStore, misEventos, misRatings, salir };
  },
});
