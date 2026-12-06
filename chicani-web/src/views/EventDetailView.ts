// [SECCIÓN] Lógica de detalle de evento (inscripción y rating)
import { defineComponent, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { Calendar, Users, Star } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';
import { extractEventId } from '@/utils/slug';
import type { Evento, RatingItem } from '@/types/models';

export default defineComponent({
  name: 'EventDetailView',
  components: { NavBar, FooterBar, PageHero, Calendar, Users, Star },
  setup() {
    const route = useRoute();
    const authStore = useAuthStore();
    const event = ref<Evento | null>(null);
    const ratings = ref<RatingItem[]>([]);
    const msg = ref('');
    const err = ref('');
    const puntuacion = ref(5);
    const comentario = ref('');

    async function load() {
      const id = extractEventId(route.params.id);
      const res = await apiFetch<{ event: Evento; ratings: RatingItem[] }>(`/api/events/${id}`);
      event.value = res.event;
      ratings.value = res.ratings;
    }

    async function inscribirme() {
      msg.value = '';
      err.value = '';
      try {
        const id = extractEventId(route.params.id);
        await apiFetch(`/api/events/${id}/attend`, {
          method: 'POST',
          body: JSON.stringify({ contador: 1 }),
        });
        msg.value = '¡Inscripción confirmada!';
        await load();
      } catch (e: any) {
        err.value = e.message;
      }
    }

    async function calificar() {
      msg.value = '';
      err.value = '';
      try {
        const id = extractEventId(route.params.id);
        await apiFetch(`/api/events/${id}/rating`, {
          method: 'POST',
          body: JSON.stringify({ puntuacion: puntuacion.value, comentario: comentario.value }),
        });
        msg.value = '¡Gracias por tu calificación!';
        comentario.value = '';
        await load();
      } catch (e: any) {
        err.value = e.message;
      }
    }

    onMounted(load);
    return { event, ratings, authStore, msg, err, puntuacion, comentario, inscribirme, calificar };
  },
});
