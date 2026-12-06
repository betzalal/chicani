// [SECCIÓN] Lógica de Preguntas Frecuentes (acordeón)
import { defineComponent, ref } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';

export default defineComponent({
  name: 'FaqView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const openIdx = ref<number | null>(0);
    const items = [
      { q: '¿Dónde queda Chicani?', a: 'En el valle de Chicani, a pocos minutos de la zona sur de La Paz, Bolivia.' },
      { q: '¿Necesito experiencia previa para yoga o meditación?', a: 'No, todas nuestras sesiones están pensadas para principiantes y practicantes habituales.' },
      { q: '¿Se pueden organizar eventos privados o parrilladas?', a: 'Sí, contáctanos para coordinar fechas disponibles en nuestra casa de campo.' },
    ];
    return { openIdx, items };
  },
});
