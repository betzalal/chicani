<!-- [SECCIÓN] Próximos eventos (3 tarjetas desde la API) -->
<template>
  <section class="seccion events-wrap">
    <div class="contenedor">
      <div class="section-top">
        <h2>Próximos eventos</h2>
        <RouterLink to="/actividades" class="btn-secundario">Ver todos</RouterLink>
      </div>

      <div class="cards-grid">
        <RouterLink v-for="ev in events" :key="ev.id" :to="`/eventos/${ev.id}`" class="tarjeta card">
          <img
            :src="ev.imagenes[0] || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80'"
            :alt="ev.nombre"
            class="card__img"
            loading="lazy"
          />
          <div class="card__body">
            <span class="card__tag">{{ ev.categoria }}</span>
            <h3>{{ ev.nombre }}</h3>
            <p class="card__desc">{{ ev.detalle }}</p>
            <div class="card__meta">
              <span><Calendar :size="15" /> {{ ev.fecha }}</span>
              <span><Users :size="15" /> {{ ev.asistentes ?? 0 }}</span>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script lang="ts" src="./NextEvents.ts"></script>

<style scoped>
.events-wrap {
  background: var(--nieve);
}
.section-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.8rem;
  gap: 1rem;
}
.cards-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}
.card {
  overflow: hidden;
  transition: transform var(--transicion);
}
.card:hover {
  transform: translateY(-4px);
}
.card__img {
  width: 100%;
  height: 190px;
  object-fit: cover;
}
.card__body {
  padding: 1.25rem;
}
.card__tag {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--naranja-tierra);
  text-transform: uppercase;
}
.card__body h3 {
  font-size: 1.15rem;
  margin: 0.35rem 0 0.5rem;
}
.card__desc {
  font-size: 0.9rem;
  color: var(--tinta-suave);
  margin-bottom: 1rem;
}
.card__meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--verde-bosque);
  font-weight: 600;
}
.card__meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
</style>
