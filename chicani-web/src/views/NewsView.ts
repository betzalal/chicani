// [SECCIÓN] Lógica de Noticias (blog noticiero)
import { defineComponent, ref, onMounted } from 'vue';
import { MapPin } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';
import type { Noticia } from '@/types/models';

export default defineComponent({
  name: 'NewsView',
  components: { NavBar, FooterBar, PageHero, MapPin },
  setup() {
    const news = ref<Noticia[]>([]);
    const tab = ref<'recientes' | 'historias'>('recientes');

    onMounted(async () => {
      try {
        const res = await apiFetch<{ news: Noticia[] }>('/api/news');
        news.value = res.news;
      } catch {
        news.value = [];
      }
    });

    return { news, tab };
  },
});
