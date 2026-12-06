<!-- [SECCIÓN] Página de Actividades (estilo retiros y experiencias) -->
<template>
  <div>
    <NavBar />
    <PageHero
      titulo="Explora nuestras actividades"
      subtitulo="Talleres, yoga, meditación, senderismo y parrilladas en Chicani, La Paz."
    />

    <main class="seccion">
      <div class="contenedor">
        <!-- [SECCIÓN] Barra superior de búsqueda -->
        <div class="tarjeta filter-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar actividad, taller o experiencia..."
            class="filter-bar__input"
          />
          <span class="filter-bar__count">{{ filteredEvents.length }} experiencias</span>
        </div>

        <div class="act-layout">
          <!-- [SECCIÓN] Sidebar de categorías -->
          <aside class="act-sidebar">
            <h3>Categorías</h3>
            <div class="act-cats">
              <button
                v-for="cat in categorias"
                :key="cat"
                :class="['cat-pill', { 'cat-pill--activa': selectedCategory === cat }]"
                @click="selectedCategory = cat"
              >
                {{ cat }}
              </button>
            </div>
          </aside>

          <!-- [SECCIÓN] Lista de tarjetas horizontales -->
          <div class="act-list">
            <article v-for="ev in filteredEvents" :key="ev.id" class="tarjeta act-card">
              <div class="act-card__media">
                <span v-if="isPast(ev.fecha)" class="act-ribbon">Finalizado</span>
                <img
                  :src="ev.imagenes[0] || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'"
                  :alt="ev.nombre"
                  class="act-card__img"
                  loading="lazy"
                />
              </div>
              <div class="act-card__body">
                <div class="act-card__top">
                  <span class="act-card__cat">{{ ev.categoria }}</span>
                  <span class="act-card__rating">
                    <Star :size="15" /> {{ ev.rating_promedio ?? '5.0' }} ({{ ev.total_ratings ?? 0 }})
                  </span>
                </div>
                <h3>{{ ev.nombre }}</h3>
                <p class="act-card__desc">{{ ev.detalle }}</p>
                <div class="act-card__meta">
                  <span><MapPin :size="15" /> Chicani, La Paz</span>
                  <span><Calendar :size="15" /> {{ ev.fecha }}</span>
                  <span><Users :size="15" /> {{ ev.asistentes ?? 0 }} inscritos</span>
                  <span v-if="isPast(ev.fecha)" class="act-next">Próxima edición: {{ nextMonthLabel(ev.fecha) }}</span>
                </div>
              </div>
              <div class="act-card__actions">
                <RouterLink :to="`/eventos/${eventSlug(ev.nombre, ev.id)}/inscribirme`" class="btn-primario">Inscribirme</RouterLink>
                <RouterLink :to="`/eventos/${eventSlug(ev.nombre, ev.id)}`" class="btn-secundario">Detalles</RouterLink>
              </div>
            </article>
          </div>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./ActivitiesView.ts"></script>

<style scoped>
.filter-bar {
  padding: 0.9rem 1.25rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}
.filter-bar__input {
  flex: 1;
  min-width: 220px;
  border: none;
  outline: none;
  font-size: 0.95rem;
  font-family: inherit;
}
.filter-bar__count {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--verde-bosque);
}
.act-layout {
  display: grid;
  gap: 2rem;
}
@media (min-width: 900px) {
  .act-layout {
    grid-template-columns: 220px 1fr;
  }
}
.act-sidebar h3 {
  font-size: 1.05rem;
  margin-bottom: 0.9rem;
}
.act-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
@media (min-width: 900px) {
  .act-cats {
    flex-direction: column;
  }
}
.cat-pill {
  text-align: left;
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--arena);
  background: var(--nieve);
  font-weight: 600;
  font-size: 0.88rem;
  color: var(--tinta-suave);
}
.cat-pill--activa {
  background: var(--verde-bosque);
  color: var(--nieve);
  border-color: var(--verde-bosque);
}
.act-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.act-card {
  display: grid;
  gap: 1.25rem;
  padding: 1.1rem;
  align-items: center;
}
@media (min-width: 768px) {
  .act-card {
    grid-template-columns: 220px 1fr auto;
  }
}
.act-card__media {
  position: relative;
}
.act-ribbon {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--error);
  color: var(--nieve);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  text-transform: uppercase;
}
.act-next {
  color: var(--naranja-tierra);
  font-weight: 700;
}
.act-card__img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 12px;
}
.act-card__top {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.35rem;
}
.act-card__cat {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--naranja-tierra);
  text-transform: uppercase;
}
.act-card__rating {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--verde-bosque);
}
.act-card__desc {
  font-size: 0.9rem;
  color: var(--tinta-suave);
  margin: 0.4rem 0 0.8rem;
}
.act-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.82rem;
  color: var(--tinta-suave);
}
.act-card__meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}
.act-card__actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
</style>
