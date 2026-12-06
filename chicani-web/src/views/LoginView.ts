// [SECCIÓN] Lógica de Login y Registro con Firebase (Correo y Google)
import { defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';
import NavBar from '@/components/layout/NavBar.vue';
import FooterBar from '@/components/layout/FooterBar.vue';
import { loginConCorreo, registrarConCorreo, loginConGoogle } from '@/services/firebase';
import { useAuthStore } from '@/stores/auth.store';

export default defineComponent({
  name: 'LoginView',
  components: { NavBar, FooterBar },
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    const isRegister = ref(false);
    const email = ref('');
    const password = ref('');
    const error = ref('');

    async function submitForm() {
      error.value = '';
      try {
        if (isRegister.value) {
          await registrarConCorreo(email.value, password.value);
        } else {
          await loginConCorreo(email.value, password.value);
        }
        await authStore.syncUser();
        router.push('/perfil');
      } catch (e: any) {
        error.value = e.message || 'Error de autenticación';
      }
    }

    async function handleGoogle() {
      error.value = '';
      try {
        await loginConGoogle();
        await authStore.syncUser();
        router.push('/perfil');
      } catch (e: any) {
        error.value = e.message || 'No se pudo iniciar sesión con Google';
      }
    }

    return { isRegister, email, password, error, submitForm, handleGoogle };
  },
});
