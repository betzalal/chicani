// [SECCIÓN] Lógica de Experiencia Destacada
import { defineComponent, ref, onMounted } from 'vue';
import { Users, Star } from 'lucide-vue-next';
import { apiFetch } from '@/services/api';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'FeaturedExperience',
  components: { Users, Star },
  setup() {
    const featured = ref<Evento | null>(null);
    const fotos = [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80',
      'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
    ];

    onMounted(async () => {
      try {
        const res = await apiFetch<{ events: Evento[] }>('/api/events');
        featured.value = res.events[0] || null;
      } catch {
        featured.value = null;
      }
    });

    return { featured, fotos };
  },
});
