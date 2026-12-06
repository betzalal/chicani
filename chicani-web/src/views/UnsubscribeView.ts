// [SECCIÓN] Lógica de Darme de baja (guarda motivo y desactiva acceso)
import { defineComponent, ref } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';

export default defineComponent({
  name: 'UnsubscribeView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const email = ref('');
    const motivo = ref('');
    const ok = ref('');
    const err = ref('');

    async function enviar() {
      ok.value = '';
      err.value = '';
      try {
        const res = await apiFetch<{ mensaje: string }>('/api/newsletter/unsubscribe', {
          method: 'POST',
          body: JSON.stringify({ email: email.value, motivo: motivo.value }),
        });
        ok.value = res.mensaje;
        email.value = '';
        motivo.value = '';
      } catch (e: any) {
        err.value = e.message;
      }
    }

    return { email, motivo, ok, err, enviar };
  },
});
