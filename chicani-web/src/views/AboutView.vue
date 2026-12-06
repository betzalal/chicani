<!-- [SECCIÓN] Página Nosotros profesional y minimalista -->
<template>
  <div>
    <NavBar />
    <PageHero
      titulo="El Santuario de Eucaliptos"
      subtitulo="Un espacio natural en Chicani, La Paz, pensado para respirar, compartir y descansar."
    />

    <main class="seccion">
      <div class="contenedor about">
        <section class="about__story">
          <img
            src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=900&q=80"
            alt="Bosque de eucaliptos en Chicani"
            class="about__img"
            loading="lazy"
          />
          <div class="about__text">
            <span class="about__tag">Nuestra historia</span>
            <h2>Una pausa real a minutos de la ciudad</h2>
            <p>
              Chicani nació como un proyecto familiar con el deseo de abrir las puertas de nuestra casa de campo a
              quienes buscan desconectarse del ritmo urbano de La Paz.
            </p>
            <p>
              Aquí combinamos el turismo tranquilo con talleres de yoga, meditación al amanecer, caminatas por
              quebradas de eucaliptos y encuentros sociales alrededor de una buena parrillada.
            </p>
            <div class="about__cta">
              <RouterLink to="/actividades" class="btn-primario">Ver próximas actividades</RouterLink>
              <RouterLink to="/contacto" class="btn-secundario">Contáctanos</RouterLink>
            </div>
          </div>
        </section>

        <section class="about__stats">
          <div v-for="c in cifras" :key="c.etiqueta" class="tarjeta stat-card">
            <strong>{{ c.valor }}</strong>
            <span>{{ c.etiqueta }}</span>
          </div>
        </section>

        <section class="about__grid">
          <div v-for="p in pilares" :key="p.titulo" class="tarjeta about__card">
            <h3>{{ p.titulo }}</h3>
            <p>{{ p.desc }}</p>
          </div>
        </section>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./AboutView.ts"></script>

<style scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
}
.about__story {
  display: grid;
  gap: 2.5rem;
  align-items: center;
}
@media (min-width: 900px) {
  .about__story {
    grid-template-columns: 1fr 1.1fr;
  }
}
.about__img {
  width: 100%;
  height: 360px;
  object-fit: cover;
  border-radius: var(--radio-tarjeta);
}
.about__tag {
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--naranja-tierra);
  letter-spacing: 0.06em;
}
.about__text h2 {
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  color: var(--verde-bosque);
  margin: 0.4rem 0 1rem;
}
.about__text p {
  color: var(--tinta-suave);
  margin-bottom: 0.9rem;
}
.about__cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-top: 1.5rem;
}
.about__stats {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
.stat-card {
  padding: 1.6rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.stat-card strong {
  font-family: var(--fuente-titulo);
  font-size: 2rem;
  color: var(--verde-bosque);
}
.stat-card span {
  font-size: 0.88rem;
  color: var(--tinta-suave);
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
