<!-- [SECCIÓN] Hero con carrusel de 3 imágenes -->
<template>
  <section class="hero" @mouseenter="paused = true" @mouseleave="paused = false">
    <div
      v-for="(s, idx) in slides"
      :key="idx"
      :class="['hero__slide', { 'hero__slide--activo': idx === current }]"
      :style="{ backgroundImage: `url(${s.src})` }"
      role="img"
      :aria-label="s.alt"
    />
    <div class="hero__overlay" />

    <div class="contenedor hero__contenido">
      <span class="hero__eyebrow">Chicani · La Paz, Bolivia</span>
      <h1 class="hero__titulo">Descubre el espacio que te rodea</h1>
      <p class="hero__sub">
        Paseos, yoga, meditación, parrilladas y descanso en nuestra casa de campo.
      </p>
      <div class="hero__acciones">
        <RouterLink to="/actividades" class="btn-primario">Explorar actividades</RouterLink>
        <RouterLink to="/nosotros" class="hero__link-sec">Conocer Chicani</RouterLink>
      </div>
    </div>

    <button class="hero__flecha hero__flecha--izq" @click="prev" aria-label="Anterior">
      <ChevronLeft :size="24" />
    </button>
    <button class="hero__flecha hero__flecha--der" @click="next" aria-label="Siguiente">
      <ChevronRight :size="24" />
    </button>

    <div class="hero__puntos">
      <button
        v-for="(_, idx) in slides"
        :key="idx"
        :class="['hero__punto', { 'hero__punto--activo': idx === current }]"
        @click="goTo(idx)"
        :aria-label="`Ir al slide ${idx + 1}`"
      />
    </div>
  </section>
</template>

<script lang="ts" src="./HeroCarousel.ts"></script>

<style scoped>
.hero {
  position: relative;
  min-height: 82vh;
  display: flex;
  align-items: center;
  color: var(--nieve);
  overflow: hidden;
}
.hero__slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transition: opacity 1s ease;
}
.hero__slide--activo {
  opacity: 1;
}
.hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(20, 64, 42, 0.45) 0%, rgba(20, 64, 42, 0.72) 100%);
}
.hero__contenido {
  position: relative;
  z-index: 2;
  max-width: 680px;
  padding-top: 3rem;
}
.hero__eyebrow {
  display: inline-block;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f3c49b;
  margin-bottom: 0.75rem;
}
.hero__titulo {
  color: var(--nieve);
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  margin-bottom: 1rem;
}
.hero__sub {
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 1.8rem;
}
.hero__acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.2rem;
}
.hero__link-sec {
  font-weight: 600;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.7);
  padding-bottom: 0.15rem;
}
.hero__flecha {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  background: rgba(20, 64, 42, 0.55);
  color: var(--nieve);
  border: none;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.hero__flecha--izq {
  left: 1rem;
}
.hero__flecha--der {
  right: 1rem;
}
.hero__puntos {
  position: absolute;
  bottom: 3.2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  gap: 0.5rem;
}
.hero__punto {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.45);
}
.hero__punto--activo {
  background: var(--naranja-tierra);
  transform: scale(1.2);
}
</style>
