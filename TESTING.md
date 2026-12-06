# Pruebas Internas — Proyecto Chicani

## 1. Backend y Base de Datos (`server/`)
- **Comando:** `npm test` (Vitest + Supertest sobre SQLite en memoria)
- **Resultado:** 5/5 pruebas aprobadas:
  - `GET /api/health` responde `200 OK`
  - `GET /api/events` devuelve los 3 eventos del seed
  - `GET /api/news` devuelve las 3 noticias del seed
  - `POST /api/contact` guarda mensaje válido (`201 Created`)
  - `POST /api/events` sin token devuelve `401 Unauthorized`
- **Seed:** `npm run seed` ejecutado correctamente (`xophera@gmail.com` como `admin`, 3 eventos, 3 noticias, 3 redes sociales).

## 2. Frontend (`chicani-web/`)
- **Comando:** `npm run build` (`vue-tsc --build` + `vite build`)
- **Resultado:** Compilación TypeScript y bundle Vite exitosos en `1.07s` sin errores.
