// [SECCIÓN] Lógica del pie de página
import { defineComponent, ref, onMounted } from 'vue';
import { apiFetch } from '@/services/api';
import type { RedSocial } from '@/types/models';

export default defineComponent({
  name: 'FooterBar',
  setup() {
    const redes = ref<RedSocial[]>([]);
    onMounted(async () => {
      try {
        const res = await apiFetch<{ redes: RedSocial[] }>('/api/social');
        redes.value = res.redes;
      } catch {
        redes.value = [];
      }
    });
    return { redes };
  },
});
