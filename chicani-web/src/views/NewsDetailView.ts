// [SECCIÓN] Lógica de detalle de noticia
import { defineComponent, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';
import type { Noticia } from '@/types/models';

export default defineComponent({
  name: 'NewsDetailView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const route = useRoute();
    const item = ref<Noticia | null>(null);

    onMounted(async () => {
      const res = await apiFetch<{ news: Noticia }>(`/api/news/${route.params.id}`);
      item.value = res.news;
    });

    return { item };
  },
});
