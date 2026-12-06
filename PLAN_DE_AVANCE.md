# Plan de Avance — Proyecto Chicani (La Paz, Bolivia)

Este documento resume la hoja de ruta para construir la plataforma web, la base de datos y la API de **Chicani**, siguiendo al pie de la letra las especificaciones de [base.md](file:///e:/app/Omarapp/base.md).

---

## 1. Arquitectura y Reglas de Trabajo

- **Frontend:** Vue 3 + Vite + TypeScript, `vue-router`, `pinia`, `lucide-vue-next`, Firebase Auth (modular), PWA (manifest + service worker).
  - Ningún `.vue` superará ~120 líneas.
  - Lógica separada en archivos `.ts` con el mismo nombre (`Componente.vue` + `Componente.ts`).
  - Estilos con variables globales en `tokens.css` (paleta del logo de Chicani) y CSS corto por componente.
  - Todo el sitio en **español**, *mobile-first* (640 / 1024 / 1280) y con anotaciones `// [SECCIÓN]`, `// [LÓGICA]`, `// [TODO]`.
- **Backend y Base de Datos:** Node 20+ + Express + SQLite (`better-sqlite3` en modo WAL) + `firebase-admin` + `zod` + `helmet` + `cors` + `express-rate-limit` + `multer` + `sharp` (imágenes `.webp` máx. 2 MB).
  - Pensado para que una futura app móvil consuma la misma API REST con `Authorization: Bearer <idToken>`.
- **Seguridad:** El archivo `chicani-4849e-firebase-adminsdk-fbsvc-8024f2ec0b.json` se moverá a `server/secrets/firebase-admin.json` y se excluirá en `.gitignore`.

---

## 2. Orquesta de Agentes y Fases de Ejecución

Trabajaremos por fases verificables (no avanzamos si una prueba falla):

### Fase 1: Base, Estructura y Referencias (Tarea 1)
- Crear el proyecto Vue 3 (`chicani-web` o raíz unificada) y el servidor (`server/`).
- Mover imágenes de referencia (`assets/imagenes/...`) a `docs/referencia/`.
- Mover y renombrar la clave de Firebase a `server/secrets/firebase-admin.json`.
- Configurar `.gitignore`, `.env`, `.env.example`, `tokens.css` y tipografías (*Fraunces* + *Montserrat*).
- **Criterio de listo:** `npm run dev` abre sin errores.

### Fase 2: Layout y Home (Tareas 2 y 3)
- **Agente Frontend:** Construir `NavBar`, `FooterBar` (3 columnas minimalista), `PageHero` y configurar `vue-router` con carga diferida y todas las vistas base.
- Construir la **Home** completa en español siguiendo la estructura de `pagina entera`:
  1. `HeroCarousel` (3 slides con crossfade cada 6s, flechas, puntos y pausa con hover).
  2. `WelcomeCard` flotante.
  3. `FeaturedExperience` (collage de 4 fotos + contadores).
  4. `ExperienceTypes` (Senderismo, Meditación, Parrilladas, Descanso, Naturaleza).
  5. `VisitPlanner` (4 tarjetas, central destacada).
  6. `NextEvents` y `LatestNews`.
- **Criterio de listo:** Navegación fluida en móvil y escritorio con los colores y estilo de Chicani.

### Fase 3: Base de Datos y API Backend (Tarea 4)
- **Agente Backend/BD:** Crear `schema.sql` con las tablas `usuarios`, `eventos`, `noticias`, `invitados`, `rating` y `redes_sociales`.
- Crear `seed.ts` (1 admin, 3 eventos, 3 noticias y redes sociales de ejemplo).
- Implementar `/api/health` y la base de Express con `helmet`, `cors`, `rate-limit` y manejo de errores.
- **Criterio de listo:** Tests de BD y `/api/health` pasan con `vitest` + `supertest`.

### Fase 4: Autenticación y Unión Front-Back (Tareas 5, 6 y 7)
- **Agente Integración:** Configurar Firebase Auth en el front (correo/contraseña + Google en `localhost`) y middleware `verifyFirebaseToken` + `requireRole` en el back.
- Implementar `POST /api/auth/sync` (creación automática de usuario en SQLite y asignación de rol `admin` si coincide con `ADMIN_EMAIL`).
- Conectar `NextEvents`, `LatestNews`, `WelcomeCard`, inscripción a eventos (`invitados`, sin duplicados) y calificaciones (`rating`, 1 a 5 estrellas, sin duplicados).
- **Criterio de listo:** Usuario nuevo aparece en SQLite; `WelcomeCard` muestra el próximo evento real; sin duplicados en invitados ni ratings.

### Fase 5: Panel de Editores y Páginas Estáticas (Tareas 8 y 9)
- Panel `/admin` protegido por roles (`editor` / `admin`): CRUD de Eventos y Noticias con subida de imágenes `.webp`, toma de lista de invitados (`asistio`), vista de ratings y gestión de roles de usuarios (solo `admin`).
- Páginas completas: *Nosotros*, *Destino* (con mapa), *Actividades*, *Contacto*, *FAQ* (acordeón accesible) y *Darme de baja*.
- **Criterio de listo:** Un `user` recibe `403` en `/admin`; un `editor` puede crear eventos y tomar lista.

### Fase 6: Pulido, Pruebas Internas y Despliegue (Tareas 10, 11 y 12)
- **Agente QA & Revisión:** Accesibilidad, SEO por ruta, favicons desde `favicon_io`, PWA (`manifest` + service worker), pruebas internas completas (`localhost:5173` + `localhost:3000`) y generación de `TESTING.md`.
- Despliegue en la VPS `144.91.118.73` (build del front en Nginx, API con `pm2`, backup diario de la `.db`, `.env` de producción).
- Entrega de un reporte final `.md` con todo lo realizado, errores corregidos, qué faltó y recomendaciones para el usuario.

---

## 3. Dudas para Resolver Antes de Empezar

Por favor, confírmame estos 4 puntos para arrancar sin bloqueos:

1. **Correo del Administrador (`ADMIN_EMAIL`):** ¿Qué correo electrónico será el administrador principal (el que recibirá rol `admin` automáticamente en su primer ingreso)?
2. **Servicio de Correo (Contacto y Darme de baja):** En `base.md` figura `[A DEFINIR: SMTP o Resend]`. ¿Usamos **Resend**, **SMTP** (ej. Gmail/Zoho/otro), o por ahora guardamos los mensajes de contacto en la base de datos / log sin envío de correo real hasta que tengan dominio?
3. **Dominio vs. IP (`144.91.118.73`):** ¿Ya cuentan con un dominio apuntando a la VPS para configurar HTTPS (Let's Encrypt) y habilitar Google Login en producción, o por ahora saldremos solo con la IP `144.91.118.73` usando correo + contraseña?
4. **Redes Sociales y Contacto:** ¿Qué enlaces reales de redes sociales (Instagram, Facebook, TikTok, WhatsApp) y qué correo/teléfono de contacto debemos poner en el seed inicial?
