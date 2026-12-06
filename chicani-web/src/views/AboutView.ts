// [SECCIÓN] Lógica de Nosotros (AboutView)
import { defineComponent } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';

export default defineComponent({
  name: 'AboutView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const pilares = [
      { titulo: 'Naturaleza viva', desc: 'Un refugio verde en Chicani, La Paz, rodeado de montañas y aire puro.' },
      { titulo: 'Bienestar integral', desc: 'Talleres de yoga, meditación y respiración consciente para reconectar.' },
      { titulo: 'Encuentro comunitario', desc: 'Casa de campo abierta para parrilladas, reuniones sociales y descanso.' },
    ];
    return { pilares };
  },
});
