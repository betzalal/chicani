// [SECCIÓN] Lógica del carrusel principal del Hero (crossfade cada 6s, pausa en hover)
import { defineComponent, ref, onMounted, onUnmounted } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

export default defineComponent({
  name: 'HeroCarousel',
  components: { ChevronLeft, ChevronRight },
  setup() {
    const slides = [
      {
        src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80',
        alt: 'Montañas y cielo abierto en Chicani, La Paz',
      },
      {
        src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1600&q=80',
        alt: 'Senderos naturales rodeados de vegetación',
      },
      {
        src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80',
        alt: 'Valle tranquilo ideal para meditación y descanso',
      },
    ];

    const current = ref(0);
    const paused = ref(false);
    let timer: ReturnType<typeof setInterval> | null = null;

    const next = () => {
      current.value = (current.value + 1) % slides.length;
    };
    const prev = () => {
      current.value = (current.value - 1 + slides.length) % slides.length;
    };
    const goTo = (idx: number) => {
      current.value = idx;
    };

    onMounted(() => {
      timer = setInterval(() => {
        if (!paused.value) next();
      }, 6000);
    });
    onUnmounted(() => {
      if (timer) clearInterval(timer);
    });

    return { slides, current, paused, next, prev, goTo };
  },
});
