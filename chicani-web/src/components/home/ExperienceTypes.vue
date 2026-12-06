<!-- [SECCIÓN] Tipos de experiencia en Chicani -->
<template>
  <section class="seccion tipos-wrap">
    <div class="contenedor">
      <div class="tipos__header">
        <h2>Tipos de experiencia</h2>
        <p>Elige cómo quieres vivir tu día en Chicani</p>
      </div>

      <div class="tipos__grid">
        <button
          v-for="t in tipos"
          :key="t.nombre"
          :class="['tarjeta tipo-card', { 'tipo-card--activo': active === t.nombre }]"
          @click="active = t.nombre"
        >
          <component :is="t.icon" :size="28" class="tipo-card__icon" />
          <h3>{{ t.nombre }}</h3>
          <p>{{ t.desc }}</p>
        </button>
      </div>
    </div>
  </section>
</template>

<script lang="ts" src="./ExperienceTypes.ts"></script>

<style scoped>
.tipos-wrap {
  background: var(--nieve);
}
.tipos__header {
  text-align: center;
  margin-bottom: 2.2rem;
}
.tipos__header p {
  color: var(--tinta-suave);
  margin-top: 0.4rem;
}
.tipos__grid {
  display: grid;
  gap: 1.2rem;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
.tipo-card {
  padding: 1.6rem 1.2rem;
  text-align: left;
  transition: all var(--transicion);
}
.tipo-card__icon {
  color: var(--verde-bosque);
  margin-bottom: 0.8rem;
}
.tipo-card h3 {
  font-size: 1.15rem;
  margin-bottom: 0.4rem;
}
.tipo-card p {
  font-size: 0.88rem;
  color: var(--tinta-suave);
}
.tipo-card--activo {
  background: var(--verde-bosque);
  color: var(--nieve);
  border-color: var(--verde-bosque);
}
.tipo-card--activo h3,
.tipo-card--activo p,
.tipo-card--activo .tipo-card__icon {
  color: var(--nieve);
}
</style>
