<!-- [SECCIÓN] Tarjeta flotante de bienvenida con próximo evento real -->
<template>
  <div class="contenedor welcome-wrap">
    <div class="tarjeta welcome">
      <div>
        <h2 class="welcome__titulo">¡Te damos la bienvenida!</h2>
        <p class="welcome__evento" v-if="nextEvent">
          <Calendar :size="18" />
          <span>Siguiente evento: <strong>{{ nextEvent.nombre }}</strong> · {{ nextEvent.fecha }}</span>
        </p>
        <p class="welcome__evento" v-else>
          <Calendar :size="18" />
          <span>Próximamente nuevas fechas en Chicani</span>
        </p>
      </div>
      <RouterLink :to="nextEvent ? `/eventos/${nextEvent.id}` : '/actividades'" class="btn-primario">
        <span>¿Quieres saber más? Ingresa aquí</span>
        <ArrowRight :size="18" />
      </RouterLink>
    </div>
  </div>
</template>

<script lang="ts" src="./WelcomeCard.ts"></script>

<style scoped>
.welcome-wrap {
  position: relative;
  z-index: 10;
  margin-top: -2.4rem;
}
.welcome {
  padding: 1.5rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  justify-content: space-between;
  align-items: flex-start;
}
@media (min-width: 768px) {
  .welcome {
    flex-direction: row;
    align-items: center;
  }
}
.welcome__titulo {
  font-size: 1.35rem;
  color: var(--verde-bosque);
  margin-bottom: 0.35rem;
}
.welcome__evento {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--tinta-suave);
  font-size: 0.95rem;
}
</style>
