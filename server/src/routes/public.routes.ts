// [SECCIÓN] Rutas públicas: health, redes sociales, contacto y baja
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';

export const publicRouter = Router();

publicRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'chicani-api', timestamp: new Date().toISOString() });
});

// [LÓGICA] Visor general de la API y BD para apichicani.safewaterislife.com (estilo API Root)
publicRouter.get('/db-overview', (req, res) => {
  const tables = ['usuarios', 'eventos', 'noticias', 'invitados', 'rating', 'categorias', 'catalogo_items', 'items_evento', 'rutas', 'contactos', 'bajas'];
  const summary: Record<string, { total: number; rows: unknown[] }> = {};
  for (const t of tables) {
    try {
      const total = (db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get() as { c: number }).c;
      const rows = db.prepare(`SELECT * FROM ${t} ORDER BY id DESC LIMIT 10`).all();
      summary[t] = { total, rows };
    } catch {
      summary[t] = { total: 0, rows: [] };
    }
  }

  if (req.headers.accept?.includes('text/html')) {
    const endpoints = [
      { nombre: 'Health', url: '/api/health' },
      { nombre: 'Eventos (GET/POST)', url: '/api/events' },
      { nombre: 'Próximo Evento', url: '/api/events/next' },
      { nombre: 'Noticias (GET/POST)', url: '/api/news' },
      { nombre: 'Categorías', url: '/api/categories' },
      { nombre: 'Catálogo Mochila', url: '/api/catalog-items' },
      { nombre: 'Rutas Cómo Llegar', url: '/api/routes' },
      { nombre: 'Redes Sociales', url: '/api/social' },
    ];
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Chicani API Root</title>
<style>body{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;background:#f8f9fa;color:#222}
h1{color:#1E5B3A} .card{background:#fff;border:1px solid #ddd;border-radius:8px;padding:1.2rem;margin-bottom:1.5rem}
a{color:#1E5B3A;font-weight:600;text-decoration:none} a:hover{text-decoration:underline}
pre{background:#f1f3f5;padding:1rem;border-radius:6px;overflow:auto;font-size:.85rem}</style></head>
<body><h1>Chicani API Root (Flutter & Web)</h1>
<div class="card"><h3>Endpoints principales</h3><ul>
${endpoints.map((e) => `<li><strong>${e.nombre}:</strong> <a href="${e.url}">${e.url}</a></li>`).join('')}
</ul><p><small>Auth en Flutter: enviar header <code>Authorization: Bearer &lt;firebase_idToken&gt;</code> y sincronizar con <code>POST /api/auth/sync</code>.</small></p></div>
<div class="card"><h3>Tablas SQLite (chicani.db)</h3>
<pre>${JSON.stringify(summary, null, 2)}</pre></div></body></html>`;
    res.type('html').send(html);
    return;
  }

  res.json({ database: 'chicani.db (SQLite WAL)', tables: summary });
});

publicRouter.get('/social', (_req, res) => {
  const redes = db.prepare('SELECT id, nombre, url, icono, orden FROM redes_sociales ORDER BY orden ASC').all();
  res.json({ redes });
});

const contactSchema = z.object({
  nombre: z.string().min(2, 'Nombre requerido').max(100),
  email: z.string().email('Correo inválido'),
  mensaje: z.string().min(5, 'Mensaje muy corto').max(2000),
});

// [LÓGICA] Guarda mensaje de contacto en SQLite
publicRouter.post('/contact', (req, res) => {
  const data = contactSchema.parse(req.body);
  db.prepare('INSERT INTO contactos (nombre, email, mensaje) VALUES (?, ?, ?)').run(
    data.nombre,
    data.email,
    data.mensaje
  );
  res.status(201).json({ ok: true, mensaje: '¡Gracias por escribirnos! Te responderemos pronto.' });
});

const unsubscribeSchema = z.object({
  email: z.string().email('Correo inválido'),
  motivo: z.string().min(3, 'Cuéntanos brevemente el motivo').max(500),
});

// [LÓGICA] Da de baja el acceso del usuario en la web y guarda el motivo
publicRouter.post('/newsletter/unsubscribe', (req, res) => {
  const data = unsubscribeSchema.parse(req.body);
  db.prepare('INSERT INTO bajas (email, motivo) VALUES (?, ?)').run(data.email, data.motivo);
  db.prepare('UPDATE usuarios SET suscrito_newsletter = 0, activo = 0 WHERE email = ?').run(data.email);
  res.json({ ok: true, mensaje: 'Tu cuenta y suscripción han sido dadas de baja. Gracias por tu tiempo en Chicani.' });
});
