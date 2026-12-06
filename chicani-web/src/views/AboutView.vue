<!-- [SECCIÓN] Página Nosotros: Intro visual + Historia, Reglas, Un día aquí, Caminos, Construcción, Cierre -->
<template>
  <div>
    <NavBar />
    <PageHero
      titulo="El Santuario de Eucaliptos"
      subtitulo="Un espacio natural en Chicani, La Paz, pensado para respirar, compartir y descansar."
    />

    <main class="seccion">
      <div class="contenedor about">
        <!-- [SECCIÓN] Intro visual superior -->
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
          <div v-for="cifra in cifras" :key="cifra.etiqueta" class="tarjeta stat-card">
            <strong>{{ cifra.valor }}</strong>
            <span>{{ cifra.etiqueta }}</span>
          </div>
        </section>

        <section class="about__grid">
          <div v-for="p in pilares" :key="p.titulo" class="tarjeta about__card-pilar">
            <h3>{{ p.titulo }}</h3>
            <p>{{ p.desc }}</p>
          </div>
        </section>

        <!-- [SECCIÓN] Todo el contenido nuevo abajo -->
        <section class="about__block">
          <span class="about__tag">{{ c.story.etiqueta }}</span>
          <h2>{{ c.story.titulo }}</h2>
          <p v-for="(p, i) in c.story.parrafos" :key="i" class="about__p">{{ p }}</p>
        </section>

        <section class="tarjeta about__rules">
          <span class="about__tag">{{ c.rules.etiqueta }}</span>
          <h2>{{ c.rules.titulo }}</h2>
          <ul class="rules-list">
            <li v-for="(r, i) in c.rules.items" :key="i">{{ r }}</li>
          </ul>
        </section>

        <section class="about__block">
          <span class="about__tag">{{ c.day.etiqueta }}</span>
          <p v-for="(p, i) in c.day.parrafos" :key="i" class="about__p">{{ p }}</p>
        </section>

        <section class="tarjeta about__card">
          <span class="about__tag">{{ c.routesTeaser.etiqueta }}</span>
          <p v-for="(p, i) in c.routesTeaser.parrafos" :key="i" class="about__p">{{ p }}</p>
          <RouterLink to="/como-llegar" class="btn-secundario">{{ c.routesTeaser.boton }}</RouterLink>
        </section>

        <section class="about__block">
          <span class="about__tag">{{ c.future.etiqueta }}</span>
          <p class="about__p">{{ c.future.texto }}</p>
          <RouterLink to="/contacto" class="btn-secundario">{{ c.future.boton }}</RouterLink>
        </section>

        <section class="tarjeta about__cta-box">
          <h2>{{ c.cta.titulo }}</h2>
          <p>{{ c.cta.texto }}</p>
          <div class="about__cta-btns">
            <RouterLink to="/actividades" class="btn-primario">{{ c.cta.botonPrimario }}</RouterLink>
            <RouterLink to="/como-llegar" class="btn-secundario">{{ c.cta.botonSecundario }}</RouterLink>
          </div>
        </section>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./AboutView.ts"></script>

<style scoped>
.about { max-width: 960px; display: flex; flex-direction: column; gap: 3rem; }
.about__story { display: grid; gap: 2.5rem; align-items: center; }
@media (min-width: 900px) { .about__story { grid-template-columns: 1fr 1.1fr; } }
.about__img { width: 100%; height: 340px; object-fit: cover; border-radius: var(--radio-tarjeta); }
.about__text h2 { font-size: clamp(1.7rem, 3vw, 2.2rem); color: var(--verde-bosque); margin: 0.4rem 0 1rem; }
.about__text p { color: var(--tinta-suave); margin-bottom: 0.9rem; }
.about__cta { display: flex; flex-wrap: wrap; gap: 0.9rem; margin-top: 1.5rem; }
.about__stats { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.stat-card { padding: 1.6rem; text-align: center; display: flex; flex-direction: column; gap: 0.3rem; }
.stat-card strong { font-family: var(--fuente-titulo); font-size: 2rem; color: var(--verde-bosque); }
.stat-card span { font-size: 0.88rem; color: var(--tinta-suave); }
.about__grid { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); }
.about__card-pilar { padding: 2rem 1.5rem; }
.about__card-pilar h3 { color: var(--verde-bosque); margin-bottom: 0.6rem; }
.about__card-pilar p { color: var(--tinta-suave); font-size: 0.94rem; }
.about__tag { display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--naranja-tierra); margin-bottom: 0.5rem; }
.about__block h2, .about__rules h2 { font-size: clamp(1.6rem, 3vw, 2.1rem); color: var(--verde-bosque); margin-bottom: 1.1rem; }
.about__p { color: var(--tinta); margin-bottom: 1rem; font-size: 1.02rem; line-height: 1.75; }
.about__rules, .about__card { padding: 2rem; }
.rules-list { list-style: none; display: flex; flex-direction: column; gap: 0.9rem; }
.rules-list li { padding-left: 1.1rem; border-left: 3px solid var(--verde-hoja); color: var(--tinta); line-height: 1.65; }
.about__cta-box { padding: 2.5rem 2rem; text-align: center; background: var(--verde-bosque); color: var(--nieve); }
.about__cta-box h2 { color: var(--nieve); font-size: 2rem; margin-bottom: 0.5rem; }
.about__cta-box p { color: rgba(255, 255, 255, 0.9); margin-bottom: 1.5rem; }
.about__cta-btns { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.9rem; }
.about__cta-box .btn-secundario { color: var(--nieve); border-color: rgba(255, 255, 255, 0.6); }
</style>
