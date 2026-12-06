<!-- [SECCIÓN] Pie de página minimalista de 3 columnas -->
<template>
  <footer class="footer">
    <div class="contenedor footer__grid">
      <div class="footer__col">
        <div class="footer__brand">
          <img src="@/assets/logo-chicani.webp" alt="Chicani" class="footer__logo" loading="lazy" />
          <span>Chicani</span>
        </div>
        <p class="footer__frase">
          Casa de campo y espacio natural en Chicani, La Paz. Paseos, yoga, meditación, parrilladas y descanso.
        </p>
      </div>

      <div class="footer__col">
        <h4 class="footer__titulo">Explorar</h4>
        <ul class="footer__lista">
          <li><RouterLink to="/nosotros">Nosotros</RouterLink></li>
          <li><RouterLink to="/actividades">Actividades</RouterLink></li>
          <li><RouterLink to="/noticias">Noticias</RouterLink></li>
          <li><RouterLink to="/faq">Preguntas Frecuentes</RouterLink></li>
          <li><RouterLink to="/contacto">Contáctanos</RouterLink></li>
        </ul>
      </div>

      <div class="footer__col">
        <h4 class="footer__titulo">Comunidad</h4>
        <div class="footer__redes">
          <a v-for="r in redes" :key="r.id" :href="r.url" target="_blank" rel="noopener">
            {{ r.nombre }}
          </a>
        </div>
        <RouterLink to="/darme-de-baja" class="footer__baja">Darme de baja</RouterLink>
      </div>
    </div>

    <div class="contenedor footer__bottom">
      <span>© 2026 Chicani · La Paz, Bolivia</span>
    </div>
  </footer>
</template>

<script lang="ts" src="./FooterBar.ts"></script>

<style scoped>
.footer {
  background: var(--verde-oscuro);
  color: rgba(255, 255, 255, 0.85);
  padding: 3.5rem 0 1.5rem;
  font-size: 0.92rem;
}
.footer__grid {
  display: grid;
  gap: 2rem;
  grid-template-columns: 1fr;
}
@media (min-width: 768px) {
  .footer__grid {
    grid-template-columns: 1.4fr 1fr 1fr;
  }
}
.footer__brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--fuente-titulo);
  font-size: 1.3rem;
  color: var(--nieve);
  margin-bottom: 0.75rem;
}
.footer__logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
}
.footer__titulo {
  color: var(--nieve);
  font-size: 1rem;
  margin-bottom: 0.8rem;
}
.footer__lista {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.footer__lista a:hover,
.footer__redes a:hover {
  color: #f3c49b;
}
.footer__redes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-bottom: 1rem;
}
.footer__baja {
  display: inline-block;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.6);
  text-decoration: underline;
}
.footer__bottom {
  margin-top: 2.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.65);
}
</style>
