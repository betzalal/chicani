<!-- [SECCIÓN] Planifica tu visita -->
<template>
  <section class="seccion">
    <div class="contenedor">
      <div class="planner__header">
        <h2>Planifica tu visita</h2>
        <p>Cuatro pasos simples para disfrutar de Chicani</p>
      </div>
      <div class="planner__grid">
        <div
          v-for="(p, i) in pasos"
          :key="i"
          :class="['tarjeta planner-card', { 'planner-card--destacado': p.destacado }]"
        >
          <span class="planner-card__num">0{{ i + 1 }}</span>
          <h3>{{ p.titulo }}</h3>
          <p>{{ p.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" src="./VisitPlanner.ts"></script>

<style scoped>
.planner__header {
  text-align: center;
  margin-bottom: 2.2rem;
}
.planner__header p {
  color: var(--tinta-suave);
}
.planner__grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
}
.planner-card {
  padding: 1.8rem 1.4rem;
}
.planner-card__num {
  font-family: var(--fuente-titulo);
  font-size: 1.6rem;
  color: var(--naranja-tierra);
  display: block;
  margin-bottom: 0.6rem;
}
.planner-card h3 {
  font-size: 1.15rem;
  margin-bottom: 0.5rem;
}
.planner-card p {
  font-size: 0.9rem;
  color: var(--tinta-suave);
}
.planner-card--destacado {
  background: var(--verde-bosque);
  color: var(--nieve);
  transform: translateY(-6px);
}
.planner-card--destacado h3,
.planner-card--destacado p {
  color: var(--nieve);
}
</style>
