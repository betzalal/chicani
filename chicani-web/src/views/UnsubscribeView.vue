<!-- [SECCIÓN] Página Darme de baja -->
<template>
  <div>
    <NavBar />
    <PageHero titulo="Darme de baja" subtitulo="Lamentamos verte partir. Tu opinión nos ayuda a mejorar." />
    <main class="seccion">
      <div class="contenedor unsub-wrap">
        <form class="tarjeta unsub-form" @submit.prevent="enviar">
          <label>
            Correo electrónico
            <input v-model="email" type="email" required placeholder="tu@correo.com" />
          </label>
          <label>
            ¿Por qué deseas darte de baja?
            <textarea v-model="motivo" rows="3" required minlength="3" placeholder="Cuéntanos brevemente..." />
          </label>
          <button type="submit" class="btn-primario">Confirmar baja</button>
          <p v-if="ok" class="msg-ok">{{ ok }}</p>
          <p v-if="err" class="msg-err">{{ err }}</p>
        </form>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./UnsubscribeView.ts"></script>

<style scoped>
.unsub-wrap {
  max-width: 520px;
}
.unsub-form {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.unsub-form label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
}
.unsub-form input,
.unsub-form textarea {
  padding: 0.7rem;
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
