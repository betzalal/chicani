// [SECCIÓN] Lógica de la tarjeta flotante de bienvenida
import { defineComponent, ref, onMounted } from 'vue';
import { Calendar, ArrowRight } from 'lucide-vue-next';
import { apiFetch } from '@/services/api';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'WelcomeCard',
  components: { Calendar, ArrowRight },
  setup() {
    const nextEvent = ref<Evento | null>(null);

    onMounted(async () => {
      try {
        const res = await apiFetch<{ event: Evento | null }>('/api/events/next');
        nextEvent.value = res.event;
      } catch {
        nextEvent.value = null;
      }
    });

    return { nextEvent };
  },
});
