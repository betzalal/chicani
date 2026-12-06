// [SECCIÓN] Lógica de Próximos Eventos en Home
import { defineComponent, ref, onMounted } from 'vue';
import { Calendar, Users } from 'lucide-vue-next';
import { apiFetch } from '@/services/api';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'NextEvents',
  components: { Calendar, Users },
  setup() {
    const events = ref<Evento[]>([]);
    onMounted(async () => {
      try {
        const res = await apiFetch<{ events: Evento[] }>('/api/events');
        events.value = res.events.slice(0, 3);
      } catch {
        events.value = [];
      }
    });
    return { events };
  },
});
