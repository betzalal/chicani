// [SECCIÓN] Lógica de la página "Cómo llegar" (/como-llegar) con MapLibre GL
import { defineComponent, ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Footprints, Bike, Car, Download, Share2, ExternalLink, AlertTriangle } from 'lucide-vue-next';
import NavBar from '@/components/layout/NavBar.vue';
import { apiFetch } from '@/services/api';
import { CHICANI_COORDS, MODE_COLORS, SATELLITE_STYLE } from '@/components/map/mapStyle';

export default defineComponent({
  name: 'RouteMapView',
  components: { NavBar, Footprints, Bike, Car, Download, Share2, ExternalLink, AlertTriangle },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const mapContainer = ref<HTMLElement | null>(null);
    const routes = ref<any[]>([]);
    const activeMode = ref<'todos' | 'pie' | 'bici' | 'auto'>('todos');
    const selectedSlug = ref<string>('');
    const copiedMsg = ref('');
    let map: any = null;

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    const filteredRoutes = computed(() =>
      activeMode.value === 'todos' ? routes.value : routes.value.filter((r) => r.modo === activeMode.value)
    );

    const selectedRoute = computed(
      () => filteredRoutes.value.find((r) => r.slug === selectedSlug.value) || filteredRoutes.value[0] || null
    );

    // [LÓGICA] Perfil de altura en SVG simple a partir de las coordenadas [lng, lat, ele]
    const elevationPoints = computed(() => {
      const coords = (selectedRoute.value?.trazo || []) as Array<[number, number, number?]>;
      const eles = coords.map((c) => c[2] ?? 3650);
      if (eles.length < 2) return '';
      const min = Math.min(...eles);
      const max = Math.max(...eles) || min + 1;
      const span = max - min || 1;
      return eles
        .map((e, i) => {
          const x = (i / (eles.length - 1)) * 280;
          const y = 55 - ((e - min) / span) * 45;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');
    });

    function selectRoute(slug: string) {
      selectedSlug.value = slug;
      router.replace(`/como-llegar/${slug}`);
      drawRoutes();
    }

    function drawRoutes() {
      if (!map || !map.isStyleLoaded()) return;
      for (const r of routes.value) {
        const srcId = `route-${r.slug}`;
        const layerId = `layer-${r.slug}`;
        const visible = activeMode.value === 'todos' || r.modo === activeMode.value;
        const isSel = selectedRoute.value?.slug === r.slug;

        if (!map.getSource(srcId)) {
          map.addSource(srcId, {
            type: 'geojson',
            data: { type: 'Feature', geometry: { type: 'LineString', coordinates: r.trazo } },
          });
          map.addLayer({
            id: layerId,
            type: 'line',
            source: srcId,
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': MODE_COLORS[r.modo as 'pie' | 'bici' | 'auto'] || '#1E5B3A',
              'line-width': isSel ? 6 : 3,
              'line-opacity': visible ? (isSel ? 1 : 0.45) : 0,
            },
          });
        } else {
          map.setPaintProperty(layerId, 'line-width', isSel ? 6 : 3);
          map.setPaintProperty(layerId, 'line-opacity', visible ? (isSel ? 1 : 0.45) : 0);
        }
      }
    }

    function googleMapsUrl(r: any): string {
      return `https://www.google.com/maps/dir/?api=1&destination=${CHICANI_COORDS[1]},${CHICANI_COORDS[0]}&travelmode=${r?.modo === 'auto' ? 'driving' : 'walking'}`;
    }

    async function compartir() {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: selectedRoute.value?.nombre || 'Cómo llegar a Chicani', url });
      } else {
        await navigator.clipboard.writeText(url);
        copiedMsg.value = 'Enlace copiado';
        setTimeout(() => (copiedMsg.value = ''), 2500);
      }
    }

    onMounted(async () => {
      const res = await apiFetch<{ routes: any[] }>('/api/routes');
      routes.value = res.routes;
      selectedSlug.value = String(route.params.slug || routes.value[0]?.slug || '');

      // [LÓGICA] Carga diferida de maplibre-gl para no pesar en Home
      const maplibregl = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');

      if (!mapContainer.value) return;
      map = new maplibregl.Map({
        container: mapContainer.value,
        style: SATELLITE_STYLE,
        center: CHICANI_COORDS,
        zoom: 12.5,
        pitch: 30,
      });

      new maplibregl.Marker({ color: '#1E5B3A' }).setLngLat(CHICANI_COORDS).addTo(map);

      map.on('load', () => {
        drawRoutes();
      });
    });

    watch(activeMode, () => {
      if (filteredRoutes.value[0]) {
        selectedSlug.value = filteredRoutes.value[0].slug;
      }
      drawRoutes();
    });

    onUnmounted(() => {
      if (map) map.remove();
    });

    return {
      mapContainer, API_URL, routes, activeMode, filteredRoutes, selectedRoute,
      elevationPoints, copiedMsg, selectRoute, googleMapsUrl, compartir,
    };
  },
});
