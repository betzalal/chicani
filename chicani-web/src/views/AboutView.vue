<!-- [SECCIÓN] Página Nosotros minimalista -->
<template>
  <div>
    <NavBar />
    <PageHero
      titulo="Sobre Chicani"
      subtitulo="Un espacio natural en La Paz pensado para respirar, compartir y descansar."
    />
    <main class="seccion">
      <div class="contenedor about">
        <div class="about__intro">
          <h2>Nuestra historia y propósito</h2>
          <p>
            Chicani nació como un proyecto familiar con el deseo de abrir las puertas de nuestra casa de campo a quienes
            buscan una pausa real cerca de la ciudad de La Paz. Aquí combinamos el turismo tranquilo con talleres de
            yoga, meditación, caminatas y encuentros sociales alrededor de una buena parrillada.
          </p>
        </div>

        <div class="about__grid">
          <div v-for="p in pilares" :key="p.titulo" class="tarjeta about__card">
            <h3>{{ p.titulo }}</h3>
            <p>{{ p.desc }}</p>
          </div>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./AboutView.ts"></script>

<style scoped>
.about__intro {
  max-width: 760px;
  margin: 0 auto 3rem;
  text-align: center;
}
.about__intro h2 {
  font-size: 2rem;
  margin-bottom: 1rem;
  color: var(--verde-bosque);
}
.about__intro p {
  color: var(--tinta-suave);
  font-size: 1.02rem;
}
.about__grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}
.about__card {
  padding: 2rem 1.5rem;
}
.about__card h3 {
  color: var(--verde-bosque);
  margin-bottom: 0.6rem;
}
.about__card p {
  color: var(--tinta-suave);
  font-size: 0.94rem;
}
</style>
