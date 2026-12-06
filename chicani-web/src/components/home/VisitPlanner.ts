// [SECCIÓN] Lógica de Planifica tu visita (4 tarjetas, central destacada)
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'VisitPlanner',
  setup() {
    const pasos = [
      { titulo: 'Elige tu fecha', desc: 'Revisa nuestro calendario de talleres y fines de semana abiertos.', destacado: false },
      { titulo: 'Reserva tu espacio', desc: 'Inscríbete en línea o coordina una visita grupal en la casa de campo.', destacado: true },
      { titulo: 'Prepárate para el valle', desc: 'Trae ropa cómoda, abrigo ligero para la tarde y buena energía.', destacado: false },
      { titulo: 'Vive Chicani', desc: 'Desconéctate del estrés y comparte en armonía con la naturaleza.', destacado: false },
    ];
    return { pasos };
  },
});
