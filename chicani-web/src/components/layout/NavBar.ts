// [SECCIÓN] Lógica de barra de navegación
import { defineComponent, ref, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { Menu, X } from 'lucide-vue-next';

export default defineComponent({
  name: 'NavBar',
  components: { Menu, X },
  props: {
    transparent: { type: Boolean, default: false },
  },
  setup(props) {
    const authStore = useAuthStore();
    const scrolled = ref(false);
    const mobileOpen = ref(false);

    const links = [
      { to: '/', label: 'Inicio' },
      { to: '/nosotros', label: 'Nosotros' },
      { to: '/actividades', label: 'Actividades' },
      { to: '/como-llegar', label: 'Cómo llegar' },
      { to: '/noticias', label: 'Noticias' },
      { to: '/contacto', label: 'Contáctanos' },
    ];

    const onScroll = () => {
      scrolled.value = window.scrollY > 40;
    };

    onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
    onUnmounted(() => window.removeEventListener('scroll', onScroll));

    return { authStore, scrolled, mobileOpen, links, isTransparent: props.transparent };
  },
});
