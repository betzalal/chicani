<!-- [SECCIÓN] Checkout de inscripción (diseño oscuro + tarjeta blanca de pago) -->
<template>
  <div>
    <NavBar />
    <main class="seccion checkout-page">
      <div class="contenedor checkout-grid" v-if="event">
        <!-- [SECCIÓN] Panel izquierdo oscuro: resumen, cupo, personas, cupón y qué incluye -->
        <section class="checkout-left">
          <div class="checkout-brand">
            <img src="@/assets/logo-chicani.webp" alt="Chicani" />
            <span>Chicani · La Paz</span>
          </div>
          <h1>{{ event.nombre }}</h1>
          <div class="checkout-price">Bs {{ total }}</div>
          <p class="checkout-cupos">Cupos disponibles: {{ cuposRestantes }} de {{ event.cupo_maximo ?? 40 }}</p>

          <div class="checkout-row">
            <label>Personas</label>
            <input v-model.number="personas" type="number" min="1" :max="Math.max(1, cuposRestantes)" />
          </div>

          <div class="checkout-row">
            <label>Cupón de descuento (ej. CHICANI10)</label>
            <input v-model="cupon" placeholder="Código opcional" />
          </div>

          <div class="checkout-summary">
            <div><span>Subtotal</span><span>Bs {{ subtotal }}</span></div>
            <div v-if="descuento > 0"><span>Descuento</span><span>- Bs {{ descuento }}</span></div>
            <div class="checkout-total"><span>Total</span><span>Bs {{ total }}</span></div>
          </div>

          <div v-if="event.incluye_pago" class="checkout-includes">
            <h3>¿Qué incluye tu pago?</h3>
            <p>{{ event.incluye_pago }}</p>
          </div>
        </section>

        <!-- [SECCIÓN] Panel derecho blanco: método de pago o Ticket QR generado -->
        <section class="tarjeta checkout-right">
          <div v-if="!ticket">
            <h2>Selecciona tu método de pago</h2>
            <div class="pay-tabs">
              <button :class="['pay-tab', { active: metodoPago === 'qr' }]" @click="metodoPago = 'qr'" aria-label="QR Simple">
                <QrCode :size="26" />
              </button>
              <button :class="['pay-tab', { active: metodoPago === 'deposito' }]" @click="metodoPago = 'deposito'" aria-label="Depósito">
                <Building2 :size="26" />
              </button>
              <button :class="['pay-tab', { active: metodoPago === 'tarjeta' }]" @click="metodoPago = 'tarjeta'" aria-label="Tarjeta">
                <CreditCard :size="26" />
              </button>
            </div>

            <div v-if="metodoPago === 'qr'" class="pay-box">
              <p>Escanea el QR de la categoría <strong>{{ event.categoria }}</strong>, realiza el pago y genera tu pase:</p>
              <img :src="qrPagoUrl" alt="QR de pago" class="qr-img" />
              <button v-if="authStore.isAuthenticated" type="button" class="btn-primario pay-btn" @click="confirmarInscripcion">
                Ya pagué · Generar mi código de asistencia
              </button>
              <RouterLink v-else to="/login" class="btn-primario pay-btn">Inicia sesión para inscribirte</RouterLink>
            </div>

            <div v-if="metodoPago === 'deposito'" class="pay-box">
              <p>Realiza el depósito o transferencia a:</p>
              <div class="bank-info">
                <strong>Banco Unión · Caja de Ahorro</strong>
                <span>Cuenta: 1000-2345-6789 · Titular: Chicani Espacio Natural</span>
              </div>
              <button v-if="authStore.isAuthenticated" type="button" class="btn-primario pay-btn" @click="confirmarInscripcion">
                Ya transferí · Generar mi código de asistencia
              </button>
              <RouterLink v-else to="/login" class="btn-primario pay-btn">Inicia sesión para inscribirte</RouterLink>
            </div>

            <form v-if="metodoPago === 'tarjeta'" class="card-form" @submit.prevent="pagarConTarjeta">
              <input v-model="cardForm.numero" required placeholder="Número de tarjeta (4532 •••• •••• ••••)" />
              <input v-model="cardForm.titular" required placeholder="Nombre del titular" />
              <div class="card-row">
                <input v-model="cardForm.exp" required placeholder="MM/AA" />
                <input v-model="cardForm.cvv" required placeholder="CVV" />
              </div>
              <button type="submit" class="btn-primario pay-btn">Pagar Bs {{ total }} con Tarjeta</button>
            </form>

            <a v-if="metodoPago !== 'tarjeta'" :href="whatsappUrl" target="_blank" rel="noopener" class="btn-secundario pay-wa">
              Enviar comprobante / Dudas por WhatsApp
            </a>
            <p v-if="err" class="msg-err">{{ err }}</p>
          </div>

          <div v-else class="ticket-box">
            <span class="ticket-ok">¡Inscripción registrada!</span>
            <h2>Tu pase de entrada</h2>
            <p>Muestra este código QR al llegar a Chicani:</p>
            <img :src="qrEntradaUrl" alt="QR de asistencia" class="qr-img" />
            <div class="ticket-code">{{ ticket.codigo_asistencia }}</div>
            <p class="ticket-meta">{{ ticket.contador }} persona(s) · Total: Bs {{ ticket.total_pagado }}</p>
            <a v-if="metodoPago !== 'tarjeta'" :href="whatsappUrl" target="_blank" rel="noopener" class="btn-primario pay-wa">
              Enviar comprobante por WhatsApp
            </a>
          </div>
        </section>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./CheckoutView.ts"></script>

<style scoped>
.checkout-page { padding-top: 7rem; }
.checkout-grid { display: grid; gap: 2rem; align-items: start; }
@media (min-width: 900px) { .checkout-grid { grid-template-columns: 1fr 1.1fr; } }
.checkout-left { background: #14221b; color: var(--nieve); padding: 2rem; border-radius: var(--radio-tarjeta); }
.checkout-brand { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1rem; font-weight: 700; }
.checkout-brand img { width: 32px; height: 32px; border-radius: 50%; }
.checkout-left h1 { color: var(--nieve); font-size: 1.5rem; margin-bottom: 0.5rem; }
.checkout-price { font-size: 2.2rem; font-weight: 700; color: #f3c49b; margin-bottom: 0.25rem; }
.checkout-cupos { font-size: 0.85rem; color: rgba(255, 255, 255, 0.7); margin-bottom: 1.5rem; }
.checkout-row { display: flex; flex-direction: column; gap: 0.3rem; margin-bottom: 1rem; font-size: 0.88rem; }
.checkout-row input { padding: 0.6rem; border-radius: 8px; border: none; }
.checkout-summary { border-top: 1px solid rgba(255, 255, 255, 0.15); padding-top: 1rem; display: flex; flex-direction: column; gap: 0.45rem; font-size: 0.92rem; }
.checkout-summary > div { display: flex; justify-content: space-between; }
.checkout-total { font-weight: 700; font-size: 1.1rem; color: #f3c49b; }
.checkout-includes { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.15); }
.checkout-includes h3 { color: var(--nieve); font-size: 1rem; margin-bottom: 0.4rem; }
.checkout-includes p { white-space: pre-line; font-size: 0.88rem; color: rgba(255, 255, 255, 0.85); }
.checkout-right { padding: 2rem; }
.checkout-right h2 { font-size: 1.3rem; margin-bottom: 1rem; }
.pay-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.7rem; margin-bottom: 1.5rem; }
.pay-tab { padding: 0.9rem; border: 1.5px solid var(--arena); border-radius: 12px; background: var(--nieve); display: grid; place-items: center; color: var(--tinta-suave); }
.pay-tab.active { border-color: var(--verde-bosque); background: #eaf4ee; color: var(--verde-bosque); }
.card-form { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
.card-form input { padding: 0.7rem; border: 1px solid var(--arena); border-radius: 10px; font-family: inherit; }
.card-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.pay-box { text-align: center; margin-bottom: 1.5rem; font-size: 0.92rem; color: var(--tinta-suave); }
.qr-img { margin: 1rem auto; border-radius: 12px; border: 1px solid var(--arena); padding: 0.5rem; background: var(--nieve); }
.bank-info { background: var(--crema); padding: 1rem; border-radius: 10px; display: flex; flex-direction: column; gap: 0.3rem; margin-top: 0.6rem; color: var(--tinta); }
.pay-btn, .pay-wa { width: 100%; margin-top: 0.6rem; }
.ticket-box { text-align: center; }
.ticket-ok { display: inline-block; background: #eaf4ee; color: var(--exito); padding: 0.3rem 0.8rem; border-radius: 999px; font-weight: 700; font-size: 0.82rem; margin-bottom: 0.6rem; }
.ticket-code { font-family: monospace; font-size: 1.4rem; font-weight: 700; color: var(--verde-bosque); margin: 0.5rem 0; }
.ticket-meta { font-size: 0.9rem; color: var(--tinta-suave); margin-bottom: 1rem; }
.msg-err { color: var(--error); font-weight: 600; margin-top: 0.8rem; }
</style>
