// [SECCIÓN] Lógica de encabezado corto para páginas internas
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'PageHero',
  props: {
    titulo: { type: String, required: true },
    subtitulo: { type: String, default: '' },
  },
});
