<!-- [SECCIÓN] Preguntas Frecuentes -->
<template>
  <div>
    <NavBar />
    <PageHero titulo="Preguntas Frecuentes" subtitulo="Resolvemos tus dudas sobre visitas y talleres en Chicani." />
    <main class="seccion">
      <div class="contenedor faq-list">
        <div v-for="(item, idx) in items" :key="idx" class="tarjeta faq-item">
          <button class="faq-q" @click="openIdx = openIdx === idx ? null : idx">
            <span>{{ item.q }}</span>
            <span>{{ openIdx === idx ? '−' : '+' }}</span>
          </button>
          <p v-if="openIdx === idx" class="faq-a">{{ item.a }}</p>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./FaqView.ts"></script>

<style scoped>
.faq-list {
  max-width: 760px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.faq-item {
  padding: 1.2rem 1.5rem;
}
.faq-q {
  width: 100%;
  background: none;
  border: none;
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  font-size: 1rem;
  text-align: left;
  color: var(--verde-bosque);
}
.faq-a {
  margin-top: 0.75rem;
  color: var(--tinta-suave);
}
</style>
