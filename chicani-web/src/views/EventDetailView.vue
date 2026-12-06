<!-- [SECCIÓN] Detalle de evento con inscripción y calificación -->
<template>
  <div>
    <NavBar />
    <PageHero :titulo="event?.nombre || 'Cargando...'" :subtitulo="event?.categoria || ''" />

    <main class="seccion" v-if="event">
      <div class="contenedor detail-grid">
        <div>
          <img
            :src="event.imagenes[0] || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80'"
            :alt="event.nombre"
            class="detail__img"
          />
          <p class="detail__contexto">{{ event.contexto }}</p>
          <RouterLink :to="`/eventos/${event.id}/que-llevar`" class="btn-secundario">
            🎒 Qué llevar en tu mochila
          </RouterLink>

          <section class="detail__ratings">
            <h3>Opiniones ({{ ratings.length }})</h3>
            <div v-for="r in ratings" :key="r.id" class="tarjeta rating-item">
              <strong>{{ r.usuario_nombre || 'Visitante' }} · {{ r.puntuacion }}/5 ★</strong>
              <p v-if="r.comentario">{{ r.comentario }}</p>
            </div>
          </section>
        </div>

        <aside class="tarjeta detail-box">
          <div class="detail-box__meta">
            <span><Calendar :size="16" /> {{ event.fecha }}</span>
            <span><Users :size="16" /> {{ event.asistentes ?? 0 }} inscritos</span>
            <span><Star :size="16" /> {{ event.rating_promedio ?? '5.0' }}</span>
          </div>

          <RouterLink :to="`/eventos/${event.id}/inscribirme`" class="btn-primario">
            Inscribirme al evento
          </RouterLink>

          <form v-if="authStore.isAuthenticated" @submit.prevent="calificar" class="rating-form">
            <h4>Deja tu calificación</h4>
            <select v-model.number="puntuacion">
              <option :value="5">5 estrellas</option>
              <option :value="4">4 estrellas</option>
              <option :value="3">3 estrellas</option>
              <option :value="2">2 estrellas</option>
              <option :value="1">1 estrella</option>
            </select>
            <textarea v-model="comentario" rows="2" placeholder="Tu experiencia..." />
            <button type="submit" class="btn-secundario">Enviar calificación</button>
          </form>

          <p v-if="msg" class="msg-ok">{{ msg }}</p>
          <p v-if="err" class="msg-err">{{ err }}</p>
        </aside>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./EventDetailView.ts"></script>

<style scoped>
.detail-grid {
  display: grid;
  gap: 2rem;
  align-items: start;
}
@media (min-width: 900px) {
  .detail-grid {
    grid-template-columns: 1.6fr 1fr;
  }
}
.detail__img {
  width: 100%;
  max-height: 380px;
  object-fit: cover;
  border-radius: var(--radio-tarjeta);
  margin-bottom: 1.5rem;
}
.detail__contexto {
  white-space: pre-line;
  margin-bottom: 1rem;
}
.detail__nota {
  padding: 0.9rem 1.1rem;
  background: var(--arena);
  border-radius: 10px;
  font-weight: 600;
}
.detail__ratings {
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
.rating-item {
  padding: 1rem;
}
.detail-box {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.detail-box__meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--verde-bosque);
}
.detail-box__meta span {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.rating-form {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-top: 1rem;
  border-top: 1px solid var(--arena);
}
.rating-form select,
.rating-form textarea {
  padding: 0.55rem;
  border: 1px solid var(--arena);
  border-radius: 8px;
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
