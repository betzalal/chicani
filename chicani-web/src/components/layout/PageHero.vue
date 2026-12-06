<!-- [SECCIÓN] Encabezado corto para vistas internas -->
<template>
  <section class="page-hero">
    <div class="contenedor">
      <h1 class="page-hero__titulo">{{ titulo }}</h1>
      <p v-if="subtitulo" class="page-hero__sub">{{ subtitulo }}</p>
    </div>
  </section>
</template>

<script lang="ts" src="./PageHero.ts"></script>

<style scoped>
.page-hero {
  background: linear-gradient(135deg, var(--verde-oscuro) 0%, var(--verde-bosque) 100%);
  color: var(--nieve);
  padding: 7.5rem 0 3.2rem;
  text-align: center;
}
.page-hero__titulo {
  color: var(--nieve);
  font-size: clamp(2rem, 4vw, 2.8rem);
  margin-bottom: 0.6rem;
}
.page-hero__sub {
  max-width: 620px;
  margin: 0 auto;
  color: rgba(255, 255, 255, 0.85);
}
</style>
