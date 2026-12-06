<!-- [SECCIÓN] Barra de navegación principal -->
<template>
  <header :class="['navbar', { 'navbar--solida': scrolled || !isTransparent }]">
    <div class="contenedor navbar__inner">
      <RouterLink to="/" class="navbar__brand">
        <img src="@/assets/logo-chicani.webp" alt="Logo Chicani" class="navbar__logo" />
        <span>Chicani</span>
      </RouterLink>

      <nav class="navbar__links">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="navbar__link">
          {{ l.label }}
        </RouterLink>
      </nav>

      <div class="navbar__actions">
        <RouterLink v-if="authStore.isEditor" to="/admin" class="navbar__admin">Panel</RouterLink>
        <RouterLink v-if="authStore.isAuthenticated" to="/perfil" class="navbar__user">
          <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Avatar" class="navbar__avatar" />
          <span v-else class="navbar__avatar-fallback">{{ authStore.user?.nombre?.[0] || 'C' }}</span>
        </RouterLink>
        <RouterLink v-else to="/login" class="btn-primario navbar__cta">Ingresar</RouterLink>

        <button class="navbar__toggle" @click="mobileOpen = !mobileOpen" aria-label="Menú">
          <X v-if="mobileOpen" :size="24" />
          <Menu v-else :size="24" />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="navbar__mobile">
      <RouterLink v-for="l in links" :key="l.to" :to="l.to" @click="mobileOpen = false">
        {{ l.label }}
      </RouterLink>
      <RouterLink v-if="authStore.isEditor" to="/admin" @click="mobileOpen = false">Panel Admin</RouterLink>
      <RouterLink :to="authStore.isAuthenticated ? '/perfil' : '/login'" @click="mobileOpen = false">
        {{ authStore.isAuthenticated ? 'Mi Perfil' : 'Ingresar' }}
      </RouterLink>
    </div>
  </header>
</template>

<script lang="ts" src="./NavBar.ts"></script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  padding: 0.9rem 0;
  background: linear-gradient(180deg, rgba(20, 64, 42, 0.78) 0%, rgba(20, 64, 42, 0) 100%);
  color: var(--nieve);
  transition: background var(--transicion), box-shadow var(--transicion);
}
.navbar--solida {
  background: var(--verde-bosque);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
}
.navbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.navbar__brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--fuente-titulo);
  font-size: 1.35rem;
  font-weight: 700;
}
.navbar__logo {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
}
.navbar__links {
  display: none;
  gap: 1.6rem;
  font-weight: 600;
  font-size: 0.95rem;
}
.navbar__link:hover,
.navbar__link.router-link-active {
  color: #f3c49b;
}
.navbar__actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
.navbar__cta {
  padding: 0.5rem 1.15rem;
  font-size: 0.9rem;
}
.navbar__admin {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.35rem 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
}
.navbar__avatar,
.navbar__avatar-fallback {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--naranja-tierra);
  display: grid;
  place-items: center;
  font-weight: 700;
}
.navbar__toggle {
  background: none;
  border: none;
  color: var(--nieve);
  display: grid;
  place-items: center;
}
.navbar__mobile {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1rem 1.5rem 1.5rem;
  background: var(--verde-oscuro);
}
@media (min-width: 1024px) {
  .navbar__links {
    display: flex;
  }
  .navbar__toggle,
  .navbar__mobile {
    display: none;
  }
}
</style>
