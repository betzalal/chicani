// [SECCIÓN] Lógica del Panel de Administración y Editores
import { defineComponent, ref, computed, onMounted } from 'vue';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import PageHero from '@/components/layout/PageHero.vue';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';

export default defineComponent({
  name: 'AdminView',
  components: { NavBar, FooterBar, PageHero },
  setup() {
    const authStore = useAuthStore();
    const tab = ref<'eventos' | 'gestionar' | 'noticias' | 'usuarios'>('eventos');
    const msg = ref('');
    const errMsg = ref('');

    const evForm = ref({
      nombre: '',
      categoria: 'Caminata',
      fecha: '',
      detalle: '',
      contexto: '',
      precio: 150,
      cupo_maximo: 40,
      incluye_pago: '',
      imagenes: [] as string[],
    });
    const newCategory = ref('');
    const categories = ref<Array<{ id: number; nombre: string; qr_url?: string | null }>>([]);
    const currentCategoryQr = computed(() => categories.value.find((c) => c.nombre === evForm.value.categoria)?.qr_url || '');

    const catalogItems = ref<Array<{ id: number; nombre: string; detalle: string; imagen: string }>>([]);
    const selectedItemIds = ref<number[]>([]);
    const newItem = ref({ nombre: '', detalle: '', imagen: '' });

    const newsForm = ref({ titulo: '', nota: '', noticia: '', imagenes: [] as string[] });
    const editorRef = ref<HTMLElement | null>(null);
    const eventsList = ref<any[]>([]);
    const editingEvent = ref<any | null>(null);
    const selectedEventGuests = ref<any[]>([]);
    const viewingGuestsFor = ref<string>('');
    const users = ref<any[]>([]);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    async function uploadFile(file: File): Promise<string> {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiFetch<{ url: string }>('/api/upload', { method: 'POST', body: fd });
      return `${API_URL}${res.url}`;
    }

    async function loadCatalogs() {
      try {
        const [catRes, itemRes] = await Promise.all([
          apiFetch<{ categories: any[] }>('/api/categories'),
          apiFetch<{ items: any[] }>('/api/catalog-items'),
        ]);
        categories.value = catRes.categories;
        catalogItems.value = itemRes.items;
      } catch (e: any) {
        errMsg.value = e.message || 'Error al cargar catálogos';
      }
    }

    async function subirQrCategoria(e: Event) {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      errMsg.value = '';
      try {
        const cat = categories.value.find((c) => c.nombre === evForm.value.categoria);
        if (!cat) return;
        const url = await uploadFile(file);
        await apiFetch(`/api/categories/${cat.id}/qr`, { method: 'PATCH', body: JSON.stringify({ qr_url: url }) });
        await loadCatalogs();
        msg.value = `QR actualizado para la categoría "${cat.nombre}".`;
      } catch (err: any) {
        errMsg.value = err.message || 'No se pudo subir el QR de la categoría';
      }
    }

    async function pegarQrCategoria(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files || []).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      const cat = categories.value.find((c) => c.nombre === evForm.value.categoria);
      if (!cat) return;
      const url = await uploadFile(file);
      await apiFetch(`/api/categories/${cat.id}/qr`, { method: 'PATCH', body: JSON.stringify({ qr_url: url }) });
      await loadCatalogs();
      msg.value = `QR pegado y guardado para "${cat.nombre}".`;
    }

    async function borrarQrCategoria() {
      const cat = categories.value.find((c) => c.nombre === evForm.value.categoria);
      if (!cat) return;
      await apiFetch(`/api/categories/${cat.id}/qr`, { method: 'PATCH', body: JSON.stringify({ qr_url: null }) });
      await loadCatalogs();
      msg.value = `QR eliminado de "${cat.nombre}".`;
    }

    async function agregarCategoria() {
      errMsg.value = '';
      if (!newCategory.value.trim()) return;
      try {
        const res = await apiFetch<{ category: { id: number; nombre: string } }>('/api/categories', {
          method: 'POST',
          body: JSON.stringify({ nombre: newCategory.value }),
        });
        evForm.value.categoria = res.category.nombre;
        newCategory.value = '';
        await loadCatalogs();
      } catch (e: any) {
        errMsg.value = e.message || 'No se pudo agregar la categoría';
      }
    }

    async function subirImagenItem(e: Event) {
      errMsg.value = '';
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        newItem.value.imagen = await uploadFile(file);
      } catch (err: any) {
        errMsg.value = err.message || 'Error al subir imagen';
      }
    }

    async function pegarImagenItem(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files || []).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      errMsg.value = '';
      try {
        newItem.value.imagen = await uploadFile(file);
        msg.value = 'Imagen pegada y subida correctamente.';
      } catch (err: any) {
        errMsg.value = err.message || 'Error al pegar imagen';
      }
    }

    async function cambiarFotoItem(id: number, e: Event) {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      errMsg.value = '';
      try {
        const url = await uploadFile(file);
        await apiFetch(`/api/catalog-items/${id}`, { method: 'PATCH', body: JSON.stringify({ imagen: url }) });
        await loadCatalogs();
        msg.value = 'Foto del ítem actualizada.';
      } catch (err: any) {
        errMsg.value = err.message || 'No se pudo actualizar la foto';
      }
    }

    async function agregarItemCatalogo() {
      errMsg.value = '';
      if (!newItem.value.nombre.trim() || !newItem.value.detalle.trim()) {
        errMsg.value = 'Completa el nombre y detalle del ítem.';
        return;
      }
      try {
        const res = await apiFetch<{ item: any }>('/api/catalog-items', {
          method: 'POST',
          body: JSON.stringify(newItem.value),
        });
        newItem.value = { nombre: '', detalle: '', imagen: '' };
        await loadCatalogs();
        selectedItemIds.value.push(res.item.id);
        msg.value = 'Ítem guardado en el catálogo.';
      } catch (e: any) {
        errMsg.value = e.message || 'No se pudo guardar el ítem';
      }
    }

    function toggleItem(id: number) {
      if (selectedItemIds.value.includes(id)) {
        selectedItemIds.value = selectedItemIds.value.filter((x) => x !== id);
      } else {
        selectedItemIds.value.push(id);
      }
    }

    async function subirImagenEvento(e: Event) {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const url = await uploadFile(file);
      evForm.value.imagenes = [url];
    }

    async function pegarImagenEvento(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files || []).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      const url = await uploadFile(file);
      evForm.value.imagenes = [url];
      msg.value = 'Imagen de portada del evento pegada.';
    }

    async function sumarInscrito(id: number) {
      await apiFetch(`/api/events/${id}/add-guest`, { method: 'POST' });
      await loadEvents();
    }

    async function restarInscrito(id: number) {
      await apiFetch(`/api/events/${id}/remove-guest`, { method: 'POST' });
      await loadEvents();
    }

    async function crearEvento() {
      msg.value = '';
      errMsg.value = '';
      try {
        const fechaFmt = evForm.value.fecha.replace('T', ' ');
        const res = await apiFetch<{ event: { id: number } }>('/api/events', {
          method: 'POST',
          body: JSON.stringify({ ...evForm.value, fecha: fechaFmt }),
        });

        const elegidos = catalogItems.value.filter((it) => selectedItemIds.value.includes(it.id));
        await Promise.all(
          elegidos.map((it) =>
            apiFetch(`/api/events/${res.event.id}/items`, {
              method: 'POST',
              body: JSON.stringify({ nombre: it.nombre, detalle: it.detalle, imagen: it.imagen, obligatorio: 1 }),
            })
          )
        );

        msg.value = `✅ Evento creado correctamente con ${elegidos.length} ítems en su mochila.`;
        evForm.value = { nombre: '', categoria: 'Caminata', fecha: '', detalle: '', contexto: '', precio: 150, cupo_maximo: 40, incluye_pago: '', imagenes: [] };
        selectedItemIds.value = [];
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e: any) {
        errMsg.value = e.message || 'No se pudo publicar el evento (verifica que iniciaste sesión como admin)';
      }
    }

    // [LÓGICA] Editor enriquecido e imágenes de Noticias
    function formatText(cmd: string) {
      document.execCommand(cmd, false);
      if (editorRef.value) newsForm.value.noticia = editorRef.value.innerHTML;
    }

    function syncEditor() {
      if (editorRef.value) newsForm.value.noticia = editorRef.value.innerHTML;
    }

    async function subirImagenNoticia(e: Event) {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      for (const f of files) {
        const url = await uploadFile(f);
        newsForm.value.imagenes.push(url);
      }
    }

    async function pegarImagenNoticia(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files || []).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      const url = await uploadFile(file);
      newsForm.value.imagenes.push(url);
      msg.value = 'Imagen pegada en la galería de la noticia.';
    }

    async function insertarImagenEnTexto(e: Event) {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const url = await uploadFile(file);
      document.execCommand('insertImage', false, url);
      syncEditor();
    }

    async function pegarImagenEnTexto(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files || []).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      const url = await uploadFile(file);
      document.execCommand('insertImage', false, url);
      syncEditor();
    }

    async function crearNoticia() {
      msg.value = '';
      errMsg.value = '';
      syncEditor();
      try {
        await apiFetch('/api/news', { method: 'POST', body: JSON.stringify(newsForm.value) });
        msg.value = 'Noticia publicada correctamente.';
        newsForm.value = { titulo: '', nota: '', noticia: '', imagenes: [] };
        if (editorRef.value) editorRef.value.innerHTML = '';
      } catch (e: any) {
        errMsg.value = e.message || 'No se pudo publicar la noticia';
      }
    }

    async function loadEvents() {
      const res = await apiFetch<{ events: any[] }>('/api/events');
      eventsList.value = res.events;
    }

    function editarEvento(ev: any) {
      editingEvent.value = { ...ev };
    }

    async function guardarEdicionEvento() {
      if (!editingEvent.value) return;
      await apiFetch(`/api/events/${editingEvent.value.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          nombre: editingEvent.value.nombre,
          precio: Number(editingEvent.value.precio),
          cupo_maximo: Number(editingEvent.value.cupo_maximo),
          detalle: editingEvent.value.detalle,
          contexto: editingEvent.value.contexto,
        }),
      });
      editingEvent.value = null;
      await loadEvents();
      msg.value = '✅ Evento actualizado.';
    }

    async function marcarLleno(ev: any) {
      const nuevoCupo = ev.asistentes ?? 0;
      await apiFetch(`/api/events/${ev.id}`, {
        method: 'PUT',
        body: JSON.stringify({ cupo_maximo: nuevoCupo }),
      });
      await loadEvents();
      msg.value = `Evento "${ev.nombre}" marcado como LLENO.`;
    }

    async function marcarPrincipal(ev: any) {
      await apiFetch(`/api/events/${ev.id}/featured`, { method: 'PATCH' });
      await loadEvents();
      msg.value = `⭐ "${ev.nombre}" es ahora el Evento Principal (Elegido).`;
    }

    async function eliminarEvento(id: number) {
      await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
      await loadEvents();
      msg.value = 'Evento eliminado.';
    }

    async function verInscritos(ev: any) {
      const res = await apiFetch<{ guests: any[] }>(`/api/events/${ev.id}/guests`);
      selectedEventGuests.value = res.guests;
      viewingGuestsFor.value = ev.nombre;
    }

    async function aprobarPago(guestId: number) {
      await apiFetch(`/api/guests/${guestId}/approve`, { method: 'PATCH' });
      const g = selectedEventGuests.value.find((x) => x.id === guestId);
      if (g) g.estado_pago = 'pagado';
      msg.value = '✅ Pago aprobado e inscrito confirmado.';
    }

    async function loadUsers() {
      if (!authStore.isAdmin) return;
      try {
        const res = await apiFetch<{ users: any[] }>('/api/users');
        users.value = res.users;
      } catch {
        // ignorar si no es admin
      }
    }

    async function cambiarRol(id: number, rol: string) {
      await apiFetch(`/api/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ rol }) });
      await loadUsers();
    }

    onMounted(() => {
      loadCatalogs();
      loadEvents();
      loadUsers();
    });

    return {
      authStore, tab, msg, errMsg, evForm, newCategory, categories, currentCategoryQr,
      catalogItems, selectedItemIds, newItem, newsForm, editorRef, eventsList, editingEvent, selectedEventGuests, viewingGuestsFor, users,
      agregarCategoria, subirQrCategoria, pegarQrCategoria, borrarQrCategoria, subirImagenEvento, pegarImagenEvento, sumarInscrito, restarInscrito, subirImagenItem, pegarImagenItem, cambiarFotoItem,
      agregarItemCatalogo, toggleItem, crearEvento, editarEvento, guardarEdicionEvento, marcarLleno, marcarPrincipal, eliminarEvento, verInscritos, aprobarPago,
      formatText, syncEditor, subirImagenNoticia, pegarImagenNoticia, insertarImagenEnTexto, pegarImagenEnTexto, crearNoticia, cambiarRol,
    };
  },
});
