// [SECCIÓN] Lógica de Actividades (filtros y listado desde /api/events)
import { defineComponent, ref, computed, onMounted } from 'vue';
import { Calendar, Users, Star, MapPin } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';
import { eventSlug } from '@/utils/slug';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'ActivitiesView',
  components: { NavBar, FooterBar, PageHero, Calendar, Users, Star, MapPin },
  setup() {
    const events = ref<Evento[]>([]);
    const selectedCategory = ref('Todas');
    const searchQuery = ref('');

    const categorias = ['Todas', 'Meditación', 'Yoga', 'Senderismo', 'Parrilladas', 'Descanso', 'Naturaleza'];

    const filteredEvents = computed(() => {
      return events.value.filter((ev) => {
        const matchCat = selectedCategory.value === 'Todas' || ev.categoria === selectedCategory.value;
        const q = searchQuery.value.trim().toLowerCase();
        const matchQ = !q || ev.nombre.toLowerCase().includes(q) || ev.detalle.toLowerCase().includes(q);
        return matchCat && matchQ;
      });
    });

    onMounted(async () => {
      try {
        const res = await apiFetch<{ events: Evento[] }>('/api/events');
        events.value = res.events;
      } catch {
        events.value = [];
      }
    });

    return { events, selectedCategory, searchQuery, categorias, filteredEvents, eventSlug };
  },
});
