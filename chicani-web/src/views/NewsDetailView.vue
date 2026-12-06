<!-- [SECCIÓN] Detalle de noticia -->
<template>
  <div>
    <NavBar />
    <PageHero :titulo="item?.titulo || 'Noticia'" :subtitulo="item?.nota || ''" />
    <main class="seccion" v-if="item">
      <div class="contenedor news-detail">
        <img
          :src="item.imagenes[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80'"
          :alt="item.titulo"
          class="news-detail__img"
        />
        <div class="news-detail__texto" v-html="item.noticia" />
        <div v-if="item.imagenes.length > 1" class="news-gallery">
          <img v-for="(img, i) in item.imagenes.slice(1)" :key="i" :src="img" :alt="item.titulo" class="news-gallery__img" loading="lazy" />
        </div>
        <RouterLink to="/noticias" class="btn-secundario">← Volver a noticias</RouterLink>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./NewsDetailView.ts"></script>

<style scoped>
.news-detail {
  max-width: 780px;
}
.news-detail__img {
  width: 100%;
  max-height: 380px;
  object-fit: cover;
  border-radius: var(--radio-tarjeta);
  margin-bottom: 1.5rem;
}
.news-detail__texto {
  white-space: pre-line;
  margin-bottom: 2rem;
  font-size: 1.02rem;
}
.news-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}
.news-gallery__img {
  width: 100%;
  height: 170px;
  object-fit: cover;
  border-radius: 12px;
}
</style>
