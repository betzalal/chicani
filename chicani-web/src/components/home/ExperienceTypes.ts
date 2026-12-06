// [SECCIÓN] Lógica de Tipos de Experiencia
import { defineComponent, ref } from 'vue';
import { Mountain, Sparkles, Flame, Coffee, Trees } from 'lucide-vue-next';

export default defineComponent({
  name: 'ExperienceTypes',
  components: { Mountain, Sparkles, Flame, Coffee, Trees },
  setup() {
    const active = ref('Senderismo');
    const tipos = [
      { nombre: 'Senderismo', desc: 'Rutas guiadas entre eucaliptos y miradores del valle.', icon: 'Mountain' },
      { nombre: 'Meditación', desc: 'Espacios silenciosos para respirar y reconectar.', icon: 'Sparkles' },
      { nombre: 'Parrilladas', desc: 'Áreas equipadas para compartir en familia o amigos.', icon: 'Flame' },
      { nombre: 'Descanso', desc: 'Casa de campo acogedora lejos del ruido urbano.', icon: 'Coffee' },
      { nombre: 'Naturaleza', desc: 'Flora local, aire puro y atardeceres inolvidables.', icon: 'Trees' },
    ];
    return { active, tipos };
  },
});
