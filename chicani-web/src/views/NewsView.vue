<!-- [SECCIÓN] Página de Noticias (estilo grid con pestañas) -->
<template>
  <div>
    <NavBar />
    <PageHero
      titulo="Noticias e Historias"
      subtitulo="Crónicas de nuestros encuentros, novedades de la casa de campo y huellas de quienes nos visitan."
    />

    <main class="seccion">
      <div class="contenedor">
        <div class="news-tabs">
          <button :class="['news-tab', { 'news-tab--activa': tab === 'recientes' }]" @click="tab = 'recientes'">
            Recientes ({{ news.length }})
          </button>
          <button :class="['news-tab', { 'news-tab--activa': tab === 'historias' }]" @click="tab = 'historias'">
            Historias de Chicani
          </button>
        </div>

        <div class="news-grid">
          <RouterLink v-for="n in news" :key="n.id" :to="`/noticias/${n.id}`" class="tarjeta news-card">
            <img
              :src="n.imagenes[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80'"
              :alt="n.titulo"
              class="news-card__img"
              loading="lazy"
            />
            <div class="news-card__body">
              <span class="news-card__loc"><MapPin :size="14" /> Chicani, La Paz</span>
              <h3>{{ n.titulo }}</h3>
              <p>{{ n.nota }}</p>
            </div>
          </RouterLink>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./NewsView.ts"></script>

<style scoped>
.news-tabs {
  display: flex;
  gap: 1.5rem;
  border-bottom: 1px solid var(--arena);
  margin-bottom: 2rem;
}
.news-tab {
  background: none;
  border: none;
  padding: 0.75rem 0.25rem;
  font-weight: 600;
  color: var(--tinta-suave);
  border-bottom: 2px solid transparent;
}
.news-tab--activa {
  color: var(--tinta);
  border-bottom-color: var(--verde-bosque);
}
.news-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
}
.news-card {
  overflow: hidden;
  transition: transform var(--transicion);
}
.news-card:hover {
  transform: translateY(-4px);
}
.news-card__img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}
.news-card__body {
  padding: 1.25rem;
}
.news-card__loc {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.78rem;
  color: var(--tinta-suave);
  margin-bottom: 0.4rem;
}
.news-card__body h3 {
  font-size: 1.12rem;
  margin-bottom: 0.45rem;
}
.news-card__body p {
  font-size: 0.9rem;
  color: var(--tinta-suave);
}
</style>
