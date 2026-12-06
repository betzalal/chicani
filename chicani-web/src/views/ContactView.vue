<!-- [SECCIÓN] Página Contáctanos minimalista -->
<template>
  <div>
    <NavBar />
    <PageHero titulo="Contáctanos" subtitulo="Escríbenos para reservas, talleres grupales o visitas a Chicani." />

    <main class="seccion">
      <div class="contenedor contact-grid">
        <div class="contact-info">
          <h2>Hablemos</h2>
          <p>Estamos en Chicani, La Paz, Bolivia. Respondemos con gusto tus consultas sobre fechas y espacios.</p>

          <div class="contact-item">
            <MapPin :size="18" />
            <a href="https://maps.app.goo.gl/XzFabzaL98yKxUmD9" target="_blank" rel="noopener">
              Chicani, La Paz · Bolivia (Ver en Google Maps)
            </a>
          </div>
          <div class="contact-item">
            <Phone :size="18" />
            <a href="https://wa.me/59176234192" target="_blank" rel="noopener">+591 76234192 (WhatsApp)</a>
          </div>
          <div class="contact-item">
            <Mail :size="18" />
            <a href="mailto:contacto@santuariodeeucaliptos.com">contacto@santuariodeeucaliptos.com</a>
          </div>
        </div>

        <form class="tarjeta contact-form" @submit.prevent="enviar">
          <label>
            Nombre
            <input v-model="nombre" type="text" required minlength="2" placeholder="Tu nombre" />
          </label>
          <label>
            Correo electrónico
            <input v-model="email" type="email" required placeholder="tu@correo.com" />
          </label>
          <label>
            Mensaje
            <textarea v-model="mensaje" rows="4" required minlength="5" placeholder="¿En qué podemos ayudarte?" />
          </label>
          <button type="submit" class="btn-primario">Enviar mensaje</button>
          <p v-if="estado" class="msg-ok">{{ estado }}</p>
          <p v-if="error" class="msg-err">{{ error }}</p>
        </form>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./ContactView.ts"></script>

<style scoped>
.contact-grid {
  display: grid;
  gap: 2.5rem;
  align-items: start;
}
@media (min-width: 768px) {
  .contact-grid {
    grid-template-columns: 1fr 1.2fr;
  }
}
.contact-info h2 {
  color: var(--verde-bosque);
  margin-bottom: 0.75rem;
}
.contact-info p {
  color: var(--tinta-suave);
  margin-bottom: 1.5rem;
}
.contact-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
  font-weight: 600;
  color: var(--tinta);
}
.contact-form {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.contact-form label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
  font-size: 0.9rem;
}
.contact-form input,
.contact-form textarea {
  padding: 0.7rem 0.9rem;
  border: 1px solid var(--arena);
  border-radius: 10px;
  font-family: inherit;
}
.msg-ok {
  color: var(--exito);
  font-weight: 600;
}
.msg-err {
  color: var(--error);
  font-weight: 600;
}
</style>
