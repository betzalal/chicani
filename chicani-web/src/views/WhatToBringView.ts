// [SECCIÓN] Lógica de Qué llevar en tu mochila (por evento)
import { defineComponent, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import { apiFetch } from '@/services/api';
import { extractEventId } from '@/utils/slug';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'WhatToBringView',
  components: { NavBar, FooterBar },
  setup() {
    const route = useRoute();
    const event = ref<Evento | null>(null);
    const items = ref<any[]>([]);
    const openTip = ref<number | null>(0);

    const tips = [
      { titulo: 'Clima en Chicani', texto: 'Mañanas frescas y tardes soleadas; lleva capas ligeras y gorra.' },
      { titulo: 'Calzado recomendado', texto: 'Zapatillas de trekking o deportivas con buena suela para senderos.' },
      { titulo: 'Cuidado del entorno', texto: 'Trae tu botella reutilizable y llévate cualquier residuo contigo.' },
    ];

    onMounted(async () => {
      const id = extractEventId(route.params.id);
      const [evRes, itemsRes] = await Promise.all([
        apiFetch<{ event: Evento }>(`/api/events/${id}`),
        apiFetch<{ items: any[] }>(`/api/events/${id}/items`),
      ]);
      event.value = evRes.event;
      items.value = itemsRes.items;
    });

    return { event, items, tips, openTip };
  },
});
