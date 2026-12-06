<!-- [SECCIÓN] Experiencia destacada con collage de 4 fotos -->
<template>
  <section class="seccion">
    <div class="contenedor featured">
      <div class="featured__collage">
        <img v-for="(f, i) in fotos" :key="i" :src="f" alt="Chicani experiencia" loading="lazy" class="featured__img" />
      </div>

      <div class="featured__info">
        <span class="featured__tag">Experiencia destacada</span>
        <h2 class="featured__titulo">{{ featured?.nombre || 'Un respiro natural a minutos de La Paz' }}</h2>
        <p class="featured__desc">
          {{ featured?.detalle || 'Disfruta de nuestra casa de campo, senderos ecológicos, talleres de yoga y parrilladas.' }}
        </p>

        <div class="featured__stats">
          <div class="featured__stat">
            <Users :size="20" />
            <span>{{ featured?.asistentes ?? 0 }} asistentes</span>
          </div>
          <div class="featured__stat">
            <Star :size="20" />
            <span>{{ featured?.rating_promedio ?? '5.0' }} calificación</span>
          </div>
        </div>

        <RouterLink :to="featured ? `/eventos/${featured.id}` : '/actividades'" class="btn-primario">
          Inscribirme
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script lang="ts" src="./FeaturedExperience.ts"></script>

<style scoped>
.featured {
  display: grid;
  gap: 2.5rem;
  align-items: center;
}
@media (min-width: 1024px) {
  .featured {
    grid-template-columns: 1.1fr 1fr;
  }
}
.featured__collage {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.9rem;
}
.featured__img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: var(--radio-tarjeta);
}
.featured__tag {
  color: var(--naranja-tierra);
  font-weight: 700;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.featured__titulo {
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  margin: 0.5rem 0 1rem;
}
.featured__desc {
  color: var(--tinta-suave);
  margin-bottom: 1.5rem;
}
.featured__stats {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.8rem;
  font-weight: 600;
  color: var(--verde-bosque);
}
.featured__stat {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
</style>
