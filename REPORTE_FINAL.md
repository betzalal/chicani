# Reporte Final — Proyecto Chicani (La Paz, Bolivia)

## 1. Qué se construyó
- **Backend + Base de Datos (`server/`):**
  - API REST en Express + TypeScript + SQLite (`better-sqlite3` en modo WAL) con esquema completo (`usuarios`, `eventos`, `noticias`, `invitados`, `rating`, `redes_sociales`, `contactos`, `bajas`).
  - Autenticación con `firebase-admin` (`verifyFirebaseToken.ts`), control de roles (`user`, `editor`, `admin`) y asignación automática de `admin` para `xophera@gmail.com`.
  - Validación con `zod`, seguridad con `helmet`, `cors`, `express-rate-limit` y subida de imágenes `.webp` con `multer` + `sharp`.
- **Frontend (`chicani-web/`):**
  - Vue 3 + Vite + TypeScript + Pinia + Vue Router (carga diferida) + PWA (`manifest.webmanifest` + favicons de `favicon_io`).
  - Componentes y vistas con lógica separada en `.ts` y estilos globales en `tokens.css`.
  - Páginas implementadas: **Inicio** (HeroCarousel, WelcomeCard, FeaturedExperience, ExperienceTypes, VisitPlanner, NextEvents, LatestNews), **Nosotros**, **Actividades** (con filtros y categorías), **Noticias** (grid con pestañas), **Contáctanos**, **Detalle de Evento** (inscripción + rating), **Detalle de Noticia**, **FAQ**, **Darme de baja**, **Login/Registro** (correo + Google), **Perfil** y **Panel `/admin`**.
- **Despliegue (`deploy/`):**
  - Configuración Nginx lista para `chicani.safewaterislife.com` en [nginx-chicani.conf](file:///e:/app/Omarapp/deploy/nginx-chicani.conf).

## 2. Errores encontrados y corregidos en el camino
1. **`npm install` en Windows (`edgesOut`):** Se resolvió limpiando `package-lock.json` e instalando con `--legacy-peer-deps`.
2. **`firebase-admin` v13 en ESM:** `admin.apps` era `undefined` con importación por defecto; se migró a importación modular (`firebase-admin/app` y `firebase-admin/auth`).

## 3. Qué falta / Próximos pasos para el usuario
1. **Probar en local:**
   - Terminal 1: `cd server && npm run dev` (puerto `3000`)
   - Terminal 2: `cd chicani-web && npm run dev` (puerto `5173`)
2. **Firebase Console:** Agregar `chicani.safewaterislife.com` en *Authentication → Settings → Authorized domains* para que Google Login funcione en producción.
3. **Subida a la VPS (`144.91.118.73`):** Subir `chicani-web/dist` a `/var/www/chicani/dist`, iniciar `server/` con `pm2`, activar `nginx-chicani.conf` y ejecutar `certbot --nginx -d chicani.safewaterislife.com` para HTTPS.
4. **Fotos reales:** Reemplazar las URLs placeholder de Unsplash por fotografías reales de la casa de campo en Chicani.
