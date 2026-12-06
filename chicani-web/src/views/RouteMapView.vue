<!-- [SECCIÓN] Mapa interactivo "Cómo llegar" estilo Roam adaptado a Chicani -->
<template>
  <div class="map-page">
    <NavBar />

    <div class="map-layout">
      <!-- [SECCIÓN] Mapa satelital con barra de modos y tarjeta flotante -->
      <div class="map-stage">
        <div ref="mapContainer" class="map-canvas" />

        <div class="mode-tabs">
          <button :class="['mode-btn', { active: activeMode === 'todos' }]" @click="activeMode = 'todos'">Todos</button>
          <button :class="['mode-btn', { active: activeMode === 'pie' }]" @click="activeMode = 'pie'">
            <Footprints :size="16" /> Pie
          </button>
          <button :class="['mode-btn', { active: activeMode === 'bici' }]" @click="activeMode = 'bici'">
            <Bike :size="16" /> Bici
          </button>
          <button :class="['mode-btn', { active: activeMode === 'auto' }]" @click="activeMode = 'auto'">
            <Car :size="16" /> Auto
          </button>
          <button type="button" class="mode-btn" @click="usarMiUbicacion">📍 Mi ubicación</button>
        </div>

        <div v-if="selectedRoute" class="tarjeta float-card">
          <span class="float-tag">{{ selectedRoute.modo.toUpperCase() }} · {{ selectedRoute.dificultad }}</span>
          <h3>{{ selectedRoute.nombre }}</h3>
          <div class="float-stats">
            <span>{{ selectedRoute.distancia_km }} km</span>
            <span>{{ selectedRoute.duracion_min }} min</span>
            <span>+{{ selectedRoute.desnivel_sube_m }} m</span>
          </div>
        </div>
      </div>

      <!-- [SECCIÓN] Panel derecho crema: lista de caminos + detalle de ruta -->
      <aside class="map-panel">
        <h2>Caminos al Santuario de Eucaliptos</h2>
        <div class="route-list">
          <button
            v-for="r in filteredRoutes"
            :key="r.slug"
            :class="['route-pill', { active: selectedRoute?.slug === r.slug }]"
            @click="selectRoute(r.slug)"
          >
            <strong>{{ r.nombre }}</strong>
            <span>{{ r.distancia_km }} km · {{ r.duracion_min }} min</span>
          </button>
        </div>

        <div v-if="selectedRoute" class="route-detail">
          <img v-if="selectedRoute.imagen" :src="selectedRoute.imagen" :alt="selectedRoute.nombre" class="detail-img" loading="lazy" />
          <p class="detail-desc">{{ selectedRoute.descripcion }}</p>

          <div v-if="elevationPoints" class="elev-box">
            <span>Perfil de altura ({{ selectedRoute.alt_min_m }}m – {{ selectedRoute.alt_max_m }}m)</span>
            <svg viewBox="0 0 280 60" class="elev-svg">
              <polyline fill="none" stroke="#1E5B3A" stroke-width="2.5" :points="elevationPoints" />
            </svg>
          </div>

          <div v-if="selectedRoute.advertencias" class="safety-box">
            <AlertTriangle :size="18" />
            <span>{{ selectedRoute.advertencias }}</span>
          </div>

          <div class="detail-actions">
            <a :href="`${API_URL}/api/routes/${selectedRoute.slug}/gpx`" class="btn-primario">
              <Download :size="16" /> Descargar GPX
            </a>
            <a v-if="selectedRoute.modo === 'auto'" :href="googleMapsUrl(selectedRoute)" target="_blank" rel="noopener" class="btn-secundario">
              <ExternalLink :size="16" /> Abrir en Google Maps
            </a>
            <button type="button" class="btn-secundario" @click="compartir">
              <Share2 :size="16" /> {{ copiedMsg || 'Compartir' }}
            </button>
          </div>

          <p class="legal-note">
            Los caminos son referenciales; recorre bajo tu responsabilidad y revisa las condiciones antes de salir.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" src="./RouteMapView.ts"></script>

<style scoped>
.map-page { min-height: 100vh; background: var(--crema); }
.map-layout { display: grid; padding-top: 64px; min-height: 100vh; }
@media (min-width: 1024px) { .map-layout { grid-template-columns: 1.4fr 1fr; height: 100vh; } }
.map-stage { position: relative; min-height: 52vh; }
.map-canvas { width: 100%; height: 100%; min-height: 52vh; }
.mode-tabs { position: absolute; top: 1rem; left: 1rem; z-index: 5; display: flex; gap: 0.45rem; flex-wrap: wrap; }
.mode-btn { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.55rem 0.95rem; border-radius: 999px; border: none; background: rgba(255, 255, 255, 0.92); font-weight: 600; font-size: 0.85rem; min-height: 40px; }
.mode-btn.active { background: var(--verde-bosque); color: var(--nieve); }
.float-card { position: absolute; bottom: 1.2rem; left: 1rem; z-index: 5; padding: 1rem 1.25rem; max-width: 300px; }
.float-tag { font-size: 0.72rem; font-weight: 700; color: var(--naranja-tierra); }
.float-card h3 { font-size: 1.05rem; margin: 0.25rem 0 0.45rem; }
.float-stats { display: flex; gap: 0.9rem; font-size: 0.82rem; font-weight: 600; color: var(--verde-bosque); }
.map-panel { padding: 1.5rem; overflow-y: auto; display: flex; flex-direction: column; gap: 1.2rem; }
.route-list { display: flex; flex-direction: column; gap: 0.55rem; }
.route-pill { text-align: left; padding: 0.85rem 1rem; border-radius: 12px; border: 1px solid var(--arena); background: var(--nieve); display: flex; flex-direction: column; gap: 0.2rem; }
.route-pill span { font-size: 0.82rem; color: var(--tinta-suave); }
.route-pill.active { border-color: var(--verde-bosque); background: #eaf4ee; }
.detail-img { width: 100%; height: 170px; object-fit: cover; border-radius: 12px; margin-bottom: 0.9rem; }
.detail-desc { font-size: 0.92rem; color: var(--tinta-suave); margin-bottom: 1rem; }
.elev-box { background: var(--nieve); border: 1px solid var(--arena); border-radius: 12px; padding: 0.8rem; margin-bottom: 1rem; font-size: 0.8rem; font-weight: 600; }
.elev-svg { width: 100%; height: 60px; margin-top: 0.4rem; }
.safety-box { display: flex; gap: 0.6rem; align-items: flex-start; background: #fff4ec; border: 1px solid #f0cfb6; color: var(--naranja-hover); padding: 0.85rem; border-radius: 12px; font-size: 0.85rem; margin-bottom: 1rem; }
.detail-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1rem; }
.legal-note { font-size: 0.78rem; color: var(--tinta-suave); }
</style>
