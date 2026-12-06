<!-- [SECCIÓN] Últimas noticias (3 tarjetas desde la API) -->
<template>
  <section class="seccion">
    <div class="contenedor">
      <div class="section-top">
        <h2>Últimas noticias</h2>
        <RouterLink to="/noticias" class="btn-secundario">Ver todas</RouterLink>
      </div>

      <div class="cards-grid">
        <RouterLink v-for="n in news" :key="n.id" :to="`/noticias/${n.id}`" class="tarjeta card">
          <img
            :src="n.imagenes[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80'"
            :alt="n.titulo"
            class="card__img"
            loading="lazy"
          />
          <div class="card__body">
            <h3>{{ n.titulo }}</h3>
            <p class="card__desc">{{ n.nota }}</p>
            <span class="card__more">Leer historia →</span>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script lang="ts" src="./LatestNews.ts"></script>

<style scoped>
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
.card__body h3 {
  font-size: 1.15rem;
  margin-bottom: 0.5rem;
}
.card__desc {
  font-size: 0.9rem;
  color: var(--tinta-suave);
  margin-bottom: 1rem;
}
.card__more {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--naranja-tierra);
}
</style>
