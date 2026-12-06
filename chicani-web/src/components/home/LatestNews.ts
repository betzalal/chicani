// [SECCIÓN] Lógica de Últimas Noticias en Home
import { defineComponent, ref, onMounted } from 'vue';
import { apiFetch } from '@/services/api';
import type { Noticia } from '@/types/models';

export default defineComponent({
  name: 'LatestNews',
  setup() {
    const news = ref<Noticia[]>([]);
    onMounted(async () => {
      try {
        const res = await apiFetch<{ news: Noticia[] }>('/api/news');
        news.value = res.news.slice(0, 3);
      } catch {
        news.value = [];
      }
    });
    return { news };
  },
});
