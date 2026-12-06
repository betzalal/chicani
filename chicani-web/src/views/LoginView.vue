<!-- [SECCIÓN] Vista de Login y Registro -->
<template>
  <div>
    <NavBar />
    <main class="seccion login-wrap">
      <div class="tarjeta login-card">
        <h1>{{ isRegister ? 'Crear cuenta' : 'Ingresar a Chicani' }}</h1>
        <p class="login-sub">Accede para inscribirte en eventos y dejar tu calificación.</p>

        <button type="button" class="btn-secundario login-google" @click="handleGoogle">
          Continuar con Google
        </button>

        <div class="login-sep"><span>o con tu correo</span></div>

        <form @submit.prevent="submitForm" class="login-form">
          <input v-model="email" type="email" required placeholder="Correo electrónico" />
          <input v-model="password" type="password" required minlength="6" placeholder="Contraseña (mín. 6)" />
          <button type="submit" class="btn-primario">
            {{ isRegister ? 'Registrarme' : 'Ingresar' }}
          </button>
        </form>

        <p v-if="error" class="login-err">{{ error }}</p>

        <button class="login-toggle" @click="isRegister = !isRegister">
          {{ isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate' }}
        </button>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./LoginView.ts"></script>

<style scoped>
.login-wrap {
  padding-top: 8rem;
  display: flex;
  justify-content: center;
  padding-left: 1rem;
  padding-right: 1rem;
}
.login-card {
  width: 100%;
  max-width: 420px;
  padding: 2.2rem;
  text-align: center;
}
.login-card h1 {
  font-size: 1.7rem;
  color: var(--verde-bosque);
  margin-bottom: 0.4rem;
}
.login-sub {
  font-size: 0.9rem;
  color: var(--tinta-suave);
  margin-bottom: 1.5rem;
}
.login-google {
  width: 100%;
}
.login-sep {
  margin: 1.2rem 0;
  font-size: 0.8rem;
  color: var(--tinta-suave);
}
.login-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.login-form input {
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--arena);
  border-radius: 10px;
  font-family: inherit;
}
.login-err {
  color: var(--error);
  font-size: 0.88rem;
  margin-top: 0.8rem;
}
.login-toggle {
  margin-top: 1.2rem;
  background: none;
  border: none;
  color: var(--verde-bosque);
  font-weight: 600;
  font-size: 0.88rem;
}
</style>
