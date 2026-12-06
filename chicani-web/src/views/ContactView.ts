// [SECCIÓN] Lógica de Contáctanos (minimalista, guarda en SQLite)
import { defineComponent, ref } from 'vue';
import { Phone, MapPin, Mail } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';

export default defineComponent({
  name: 'ContactView',
  components: { NavBar, FooterBar, PageHero, Phone, MapPin, Mail },
  setup() {
    const nombre = ref('');
    const email = ref('');
    const mensaje = ref('');
    const estado = ref('');
    const error = ref('');

    async function enviar() {
      estado.value = '';
      error.value = '';
      try {
        const res = await apiFetch<{ mensaje: string }>('/api/contact', {
          method: 'POST',
          body: JSON.stringify({ nombre: nombre.value, email: email.value, mensaje: mensaje.value }),
        });
        estado.value = res.mensaje;
        nombre.value = '';
        email.value = '';
        mensaje.value = '';
      } catch (e: any) {
        error.value = e.message || 'No se pudo enviar el mensaje';
      }
    }

    return { nombre, email, mensaje, estado, error, enviar };
  },
});
