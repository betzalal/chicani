<!-- [SECCIÓN] Vista de Perfil de usuario -->
<template>
  <div>
    <NavBar />
    <PageHero :titulo="authStore.user?.nombre || 'Mi Perfil'" :subtitulo="authStore.user?.email || ''" />
    <main class="seccion">
      <div class="contenedor profile-grid">
        <div class="tarjeta profile-box">
          <h3>Mi cuenta</h3>
          <p>Rol: <strong>{{ authStore.user?.rol }}</strong></p>
          <button class="btn-secundario" @click="salir">Cerrar sesión</button>
        </div>

        <div class="tarjeta profile-box">
          <h3>Mis eventos inscritos ({{ misEventos.length }})</h3>
          <ul class="profile-list">
            <li v-for="ev in misEventos" :key="ev.id" class="profile-ev">
              <RouterLink :to="`/eventos/${ev.id}`"><strong>{{ ev.nombre }}</strong> · {{ ev.fecha }}</RouterLink>
              <span :class="ev.estado_pago === 'pagado' ? 'badge-ok' : 'badge-wait'">
                {{ ev.estado_pago === 'pagado' ? '✅ Inscrito (Confirmado)' : '⏳ Pendiente de verificación' }}
                <template v-if="ev.codigo_asistencia"> · {{ ev.codigo_asistencia }}</template>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./ProfileView.ts"></script>

<style scoped>
.profile-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}
.profile-box {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.profile-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.profile-ev {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.badge-ok { color: var(--exito); font-size: 0.85rem; font-weight: 700; }
.badge-wait { color: var(--naranja-tierra); font-size: 0.85rem; font-weight: 700; }
</style>
