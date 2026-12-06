<!-- [SECCIÓN] Página Qué llevar en tu mochila (inspirada en referencia de equipamiento) -->
<template>
  <div>
    <NavBar />
    <main class="seccion pack-page">
      <div class="contenedor">
        <!-- [SECCIÓN] Bloque superior: info + acordeón a la izquierda, foto mochila a la derecha -->
        <div class="pack-hero">
          <div class="pack-hero__info">
            <RouterLink :to="`/eventos/${$route.params.id}`" class="pack-back">← Volver al evento</RouterLink>
            <h1>Qué llevar en tu mochila</h1>
            <p class="pack-sub">{{ event?.nombre || 'Prepara tu visita a Chicani' }}</p>
            <p class="pack-desc">
              {{ event?.mensaje || 'Preparamos esta lista esencial para que disfrutes tu experiencia con total comodidad.' }}
            </p>

            <div class="pack-tips">
              <div v-for="(t, i) in tips" :key="i" class="pack-tip">
                <button class="pack-tip__btn" @click="openTip = openTip === i ? null : i">
                  <span>{{ t.titulo }}</span>
                  <span>{{ openTip === i ? '−' : '+' }}</span>
                </button>
                <p v-if="openTip === i" class="pack-tip__body">{{ t.texto }}</p>
              </div>
            </div>
          </div>

          <div class="pack-hero__media">
            <img
              src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80"
              alt="Mochila recomendada para Chicani"
              class="pack-hero__img"
            />
          </div>
        </div>

        <!-- [SECCIÓN] Lista de ítems necesarios abajo -->
        <section class="pack-items">
          <div class="pack-items__head">
            <h2>Lista de ítems recomendados ({{ items.length }})</h2>
          </div>

          <div class="pack-grid" v-if="items.length">
            <article v-for="it in items" :key="it.id" class="tarjeta pack-card">
              <img
                :src="it.imagen || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80'"
                :alt="it.nombre"
                class="pack-card__img"
                loading="lazy"
              />
              <div class="pack-card__body">
                <span class="pack-card__tag">{{ it.obligatorio ? 'Esencial' : 'Opcional' }}</span>
                <h3>{{ it.nombre }}</h3>
                <p>{{ it.detalle }}</p>
              </div>
            </article>
          </div>
          <p v-else class="pack-empty">El administrador aún no agregó ítems específicos para este evento.</p>
        </section>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./WhatToBringView.ts"></script>

<style scoped>
.pack-page {
  padding-top: 7rem;
}
.pack-back {
  display: inline-block;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--verde-bosque);
  margin-bottom: 1rem;
}
.pack-hero {
  display: grid;
  gap: 2.5rem;
  align-items: center;
  padding-bottom: 3rem;
  border-bottom: 1px solid var(--arena);
}
@media (min-width: 900px) {
  .pack-hero {
    grid-template-columns: 1fr 1fr;
  }
}
.pack-hero__info h1 {
  font-size: clamp(2rem, 4vw, 2.8rem);
  margin-bottom: 0.4rem;
}
.pack-sub {
  font-weight: 700;
  color: var(--naranja-tierra);
  margin-bottom: 0.8rem;
}
.pack-desc {
  color: var(--tinta-suave);
  margin-bottom: 1.5rem;
}
.pack-tip {
  border-top: 1px solid var(--arena);
  padding: 0.75rem 0;
}
.pack-tip__btn {
  width: 100%;
  background: none;
  border: none;
  display: flex;
  justify-content: space-between;
  font-weight: 600;
  font-size: 0.95rem;
}
.pack-tip__body {
  margin-top: 0.45rem;
  font-size: 0.88rem;
  color: var(--tinta-suave);
}
.pack-hero__img {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  border-radius: var(--radio-tarjeta);
}
.pack-items {
  padding-top: 2.5rem;
}
.pack-items__head {
  margin-bottom: 1.5rem;
}
.pack-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
}
.pack-card {
  overflow: hidden;
}
.pack-card__img {
  width: 100%;
  height: 170px;
  object-fit: cover;
}
.pack-card__body {
  padding: 1rem;
}
.pack-card__tag {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--naranja-tierra);
}
.pack-card__body h3 {
  font-size: 1rem;
  margin: 0.25rem 0;
}
.pack-card__body p {
  font-size: 0.85rem;
  color: var(--tinta-suave);
}
.pack-empty {
  color: var(--tinta-suave);
}
</style>
