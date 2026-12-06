// [SECCIÓN] Rutas públicas: health, redes sociales, contacto y baja
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';

export const publicRouter = Router();

publicRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'chicani-api', timestamp: new Date().toISOString() });
});

// [LÓGICA] Visor general de la base de datos para apichicani.safewaterislife.com
publicRouter.get('/db-overview', (_req, res) => {
  const tables = ['usuarios', 'eventos', 'noticias', 'invitados', 'rating', 'categorias', 'catalogo_items', 'items_evento', 'contactos', 'bajas'];
  const summary: Record<string, { total: number; rows: unknown[] }> = {};
  for (const t of tables) {
    const total = (db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get() as { c: number }).c;
    const rows = db.prepare(`SELECT * FROM ${t} ORDER BY id DESC LIMIT 20`).all();
    summary[t] = { total, rows };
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
