// [SECCIÓN] Lógica de Checkout / Inscripción con QR, Tarjeta y Depósito
import { defineComponent, ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { QrCode, Building2, CreditCard } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';
import { extractEventId } from '@/utils/slug';
import type { Evento } from '@/types/models';

export default defineComponent({
  name: 'CheckoutView',
  components: { NavBar, FooterBar, QrCode, Building2, CreditCard },
  setup() {
    const route = useRoute();
    const authStore = useAuthStore();
    const event = ref<Evento | null>(null);
    const personas = ref(1);
    const cupon = ref('');
    const metodoPago = ref<'qr' | 'tarjeta' | 'deposito'>('qr');
    const ticket = ref<{ codigo_asistencia: string; total_pagado: number; contador: number } | null>(null);
    const categoryQrUrl = ref<string | null>(null);
    const cardForm = ref({ numero: '', titular: '', exp: '', cvv: '' });
    const err = ref('');

    const subtotal = computed(() => (event.value?.precio ?? 0) * personas.value);
    const descuento = computed(() => (cupon.value.trim().toUpperCase() === 'CHICANI10' ? subtotal.value * 0.1 : 0));
    const total = computed(() => Math.max(0, Math.round((subtotal.value - descuento.value) * 100) / 100));

    const cuposRestantes = computed(() =>
      Math.max(0, (event.value?.cupo_maximo ?? 40) - (event.value?.asistentes ?? 0))
    );

    const qrPagoUrl = computed(() => {
      if (categoryQrUrl.value) return categoryQrUrl.value;
      const data = encodeURIComponent(`CHICANI-PAGO|EV:${event.value?.id}|BS:${total.value}`);
      return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${data}`;
    });

    const qrEntradaUrl = computed(() => {
      if (!ticket.value) return '';
      const data = encodeURIComponent(`CHICANI-ENTRADA|${ticket.value.codigo_asistencia}|PERS:${ticket.value.contador}`);
      return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${data}`;
    });

    const whatsappUrl = computed(() => {
      const texto = encodeURIComponent(
        `Hola Chicani! Envío mi comprobante de pago para "${event.value?.nombre}" (${personas.value} personas, Total: Bs ${total.value}). Código: ${ticket.value?.codigo_asistencia || 'Pendiente'}`
      );
      return `https://wa.me/59176234192?text=${texto}`;
    });

    async function pagarConTarjeta() {
      err.value = '';
      try {
        const id = extractEventId(route.params.id);
        const res = await apiFetch<{ codigo_asistencia: string; total_pagado: number; contador: number }>(
          `/api/events/${id}/pay-card`,
          {
            method: 'POST',
            body: JSON.stringify({
              contador: personas.value,
              cupon: cupon.value,
              ...cardForm.value,
            }),
          }
        );
        ticket.value = res;
      } catch (e: any) {
        err.value = e.message || 'No se pudo procesar el pago con tarjeta';
      }
    }

    async function confirmarInscripcion() {
      err.value = '';
      try {
        const id = extractEventId(route.params.id);
        const res = await apiFetch<{ codigo_asistencia: string; total_pagado: number; contador: number }>(
          `/api/events/${id}/attend`,
          {
            method: 'POST',
            body: JSON.stringify({
              contador: personas.value,
              metodo_pago: metodoPago.value,
              cupon: cupon.value,
            }),
          }
        );
        ticket.value = res;
      } catch (e: any) {
        err.value = e.message || 'No se pudo completar la inscripción';
      }
    }

    onMounted(async () => {
      const id = extractEventId(route.params.id);
      const [evRes, catRes] = await Promise.all([
        apiFetch<{ event: Evento }>(`/api/events/${id}`),
        apiFetch<{ categories: Array<{ nombre: string; qr_url?: string | null }> }>('/api/categories'),
      ]);
      event.value = evRes.event;
      const cat = catRes.categories.find((c) => c.nombre === evRes.event.categoria);
      categoryQrUrl.value = cat?.qr_url || null;
    });

    return {
      authStore, event, personas, cupon, metodoPago, ticket, cardForm, err,
      subtotal, descuento, total, cuposRestantes, qrPagoUrl, qrEntradaUrl, whatsappUrl, confirmarInscripcion, pagarConTarjeta,
    };
  },
});
