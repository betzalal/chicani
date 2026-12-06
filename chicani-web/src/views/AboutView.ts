// [SECCIÓN] Lógica de Nosotros (AboutView)
import { defineComponent } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { ABOUT_CONTENT } from '@/content/about';

export default defineComponent({
  name: 'AboutView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const pilares = [
      { titulo: 'Naturaleza viva', desc: 'Un refugio verde en Chicani, La Paz, rodeado de bosques de eucalipto, montañas y aire puro.' },
      { titulo: 'Bienestar integral', desc: 'Talleres de yoga, meditación, respiración consciente y caminatas guiadas para reconectar.' },
      { titulo: 'Encuentro comunitario', desc: 'Casa de campo abierta para parrilladas, fogatas, reuniones sociales y descanso real.' },
    ];

    const cifras = [
      { valor: '25 min', etiqueta: 'Desde la Zona Sur de La Paz' },
      { valor: '3+ ha', etiqueta: 'De bosque y senderos naturales' },
    ];

    return { c: ABOUT_CONTENT, pilares, cifras };
  },
});
