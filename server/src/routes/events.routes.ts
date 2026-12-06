// [SECCIÓN] Rutas de eventos, actividades, invitados y calificaciones
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { requireRole } from '../middleware/requireRole.js';
import { processRedEnlacePayment } from '../services/redEnlace.service.js';

export const eventsRouter = Router();

const eventSchema = z.object({
  nombre: z.string().min(3).max(120),
  categoria: z.string().min(2).max(50).default('Naturaleza'),
  fecha: z.string().min(4).max(40),
  detalle: z.string().min(5).max(90),
  contexto: z.string().min(1).max(5000),
  imagenes: z.array(z.string()).default([]),
  mensaje: z.string().max(500).optional().nullable(),
  precio: z.number().min(0).default(0),
  cupo_maximo: z.number().int().min(0).max(1000).default(40),
  incluye_pago: z.string().max(3000).optional().nullable(),
});

// [LÓGICA] Listar eventos con conteo de asistentes y rating promedio
eventsRouter.get('/events', (req, res) => {
  const categoria = typeof req.query.categoria === 'string' ? req.query.categoria.trim() : '';
  const sql = `
    SELECT e.*,
      (SELECT COALESCE(SUM(contador), 0) FROM invitados WHERE evento_id = e.id) as asistentes,
      (SELECT ROUND(AVG(puntuacion), 1) FROM rating WHERE evento_id = e.id) as rating_promedio,
      (SELECT COUNT(*) FROM rating WHERE evento_id = e.id) as total_ratings
    FROM eventos e
    ${categoria ? 'WHERE e.categoria = ?' : ''}
    ORDER BY e.fecha ASC
  `;
  const rows = categoria ? db.prepare(sql).all(categoria) : db.prepare(sql).all();
  res.json({
    events: rows.map((r: any) => ({ ...r, imagenes: JSON.parse(r.imagenes || '[]') })),
  });
});

// [LÓGICA] Próximo evento (prioriza el evento Elegido / principal)
eventsRouter.get('/events/next', (_req, res) => {
  const row = db
    .prepare(
      `SELECT id, nombre, categoria, fecha, detalle, imagenes, es_principal
       FROM eventos
       WHERE es_principal = 1 OR fecha >= datetime('now', '-1 day')
       ORDER BY es_principal DESC, fecha ASC LIMIT 1`
    )
    .get() as any;

  if (!row) {
    res.json({ event: null });
    return;
  }
  res.json({ event: { ...row, imagenes: JSON.parse(row.imagenes || '[]') } });
});

// [LÓGICA] Detalle de evento
eventsRouter.get('/events/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare(
      `SELECT e.*,
        (SELECT COALESCE(SUM(contador), 0) FROM invitados WHERE evento_id = e.id) as asistentes,
        (SELECT ROUND(AVG(puntuacion), 1) FROM rating WHERE evento_id = e.id) as rating_promedio,
        (SELECT COUNT(*) FROM rating WHERE evento_id = e.id) as total_ratings
       FROM eventos e WHERE e.id = ?`
    )
    .get(id) as any;

  if (!row) {
    res.status(404).json({ error: 'Evento no encontrado' });
    return;
  }
  const ratings = db
    .prepare(
      `SELECT r.id, r.puntuacion, r.comentario, r.fecha, u.nombre as usuario_nombre, u.avatar as usuario_avatar
       FROM rating r
       JOIN usuarios u ON u.id = r.usuario_id
       JOIN eventos e ON e.id = r.evento_id
       WHERE e.nombre = ?
       ORDER BY r.fecha DESC`
    )
    .all(row.nombre);

  res.json({ event: { ...row, imagenes: JSON.parse(row.imagenes || '[]') }, ratings });
});

// [LÓGICA] Crear evento (editor o admin)
eventsRouter.post('/events', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const data = eventSchema.parse(req.body);
  const info = db
    .prepare(
      `INSERT INTO eventos (nombre, categoria, fecha, detalle, contexto, imagenes, mensaje, precio, cupo_maximo, incluye_pago, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.nombre,
      data.categoria,
      data.fecha,
      data.detalle,
      data.contexto,
      JSON.stringify(data.imagenes),
      data.mensaje ?? null,
      data.precio,
      data.cupo_maximo,
      data.incluye_pago ?? null,
      req.authUser!.id
    );
  const created = db.prepare('SELECT * FROM eventos WHERE id = ?').get(info.lastInsertRowid) as any;
  res.status(201).json({ event: { ...created, imagenes: JSON.parse(created.imagenes || '[]') } });
});

// [LÓGICA] Editar evento (editor o admin)
eventsRouter.put('/events/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const data = eventSchema.partial().parse(req.body);
  const existing = db.prepare('SELECT * FROM eventos WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Evento no encontrado' });
    return;
  }
  db.prepare(
    `UPDATE eventos SET
      nombre = COALESCE(?, nombre),
      categoria = COALESCE(?, categoria),
      fecha = COALESCE(?, fecha),
      detalle = COALESCE(?, detalle),
      contexto = COALESCE(?, contexto),
      imagenes = COALESCE(?, imagenes),
      mensaje = COALESCE(?, mensaje)
     WHERE id = ?`
  ).run(
    data.nombre ?? null,
    data.categoria ?? null,
    data.fecha ?? null,
    data.detalle ?? null,
    data.contexto ?? null,
    data.imagenes ? JSON.stringify(data.imagenes) : null,
    data.mensaje ?? null,
    id
  );
  const updated = db.prepare('SELECT * FROM eventos WHERE id = ?').get(id) as any;
  res.json({ event: { ...updated, imagenes: JSON.parse(updated.imagenes || '[]') } });
});

// [LÓGICA] Marcar un evento como principal (El Elegido)
eventsRouter.patch('/events/:id/featured', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  db.prepare('UPDATE eventos SET es_principal = 0').run();
  const info = db.prepare('UPDATE eventos SET es_principal = 1 WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Evento no encontrado' });
    return;
  }
  res.json({ ok: true, es_principal: 1 });
});

// [LÓGICA] Eliminar evento (editor o admin)
eventsRouter.delete('/events/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM eventos WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Evento no encontrado' });
    return;
  }
  res.json({ ok: true });
});

// [LÓGICA] Restar -1 inscrito manual desde el panel admin
eventsRouter.post('/events/:id/remove-guest', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const existing = db
    .prepare('SELECT id, contador FROM invitados WHERE evento_id = ? ORDER BY id DESC LIMIT 1')
    .get(eventoId) as { id: number; contador: number } | undefined;

  if (existing) {
    if (existing.contador > 1) {
      db.prepare('UPDATE invitados SET contador = contador - 1 WHERE id = ?').run(existing.id);
    } else {
      db.prepare('DELETE FROM invitados WHERE id = ?').run(existing.id);
    }
  }
  res.json({ ok: true });
});

// [LÓGICA] Inscribirse a evento con validación de cupo, cupón y código QR
eventsRouter.post('/events/:id/attend', verifyFirebaseToken, requireRole('user', 'editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const body = z
    .object({
      contador: z.number().int().min(1).max(20).default(1),
      metodo_pago: z.enum(['qr', 'tarjeta', 'deposito']).default('qr'),
      cupon: z.string().max(30).optional().nullable(),
    })
    .parse(req.body ?? {});

  const ev = db.prepare('SELECT id, precio, cupo_maximo FROM eventos WHERE id = ?').get(eventoId) as
    | { id: number; precio: number; cupo_maximo: number }
    | undefined;
  if (!ev) {
    res.status(404).json({ error: 'Evento no encontrado' });
    return;
  }

  const actuales = (
    db.prepare('SELECT COALESCE(SUM(contador), 0) as c FROM invitados WHERE evento_id = ?').get(eventoId) as { c: number }
  ).c;

  if (actuales + body.contador > ev.cupo_maximo) {
    res.status(400).json({ error: `Solo quedan ${Math.max(0, ev.cupo_maximo - actuales)} cupos disponibles.` });
    return;
  }

  let total = ev.precio * body.contador;
  if (body.cupon?.trim().toUpperCase() === 'CHICANI10') {
    total = Math.round(total * 0.9 * 100) / 100;
  }

  const codigo = `CHI-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  try {
    const info = db
      .prepare(
        `INSERT INTO invitados (usuario_id, evento_id, contador, codigo_asistencia, metodo_pago, total_pagado, cupon)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(req.authUser!.id, eventoId, body.contador, codigo, body.metodo_pago, total, body.cupon ?? null);

    res.status(201).json({
      id: info.lastInsertRowid,
      ok: true,
      codigo_asistencia: codigo,
      total_pagado: total,
      contador: body.contador,
    });
  } catch (err: any) {
    if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Ya estás inscrito en este evento' });
      return;
    }
    throw err;
  }
});

// [LÓGICA] Pago directo con tarjeta (Red Enlace) -> aprueba y genera pase QR
eventsRouter.post('/events/:id/pay-card', verifyFirebaseToken, requireRole('user', 'editor', 'admin'), async (req, res, next) => {
  try {
    const eventoId = Number(req.params.id);
    const body = z
      .object({
        contador: z.number().int().min(1).max(20).default(1),
        cupon: z.string().max(30).optional().nullable(),
        numero: z.string().min(13).max(25),
        titular: z.string().min(2).max(100),
        exp: z.string().min(4).max(7),
        cvv: z.string().min(3).max(4),
      })
      .parse(req.body ?? {});

    const ev = db.prepare('SELECT id, precio, cupo_maximo FROM eventos WHERE id = ?').get(eventoId) as
      | { id: number; precio: number; cupo_maximo: number }
      | undefined;
    if (!ev) {
      res.status(404).json({ error: 'Evento no encontrado' });
      return;
    }

    const actuales = (
      db.prepare('SELECT COALESCE(SUM(contador), 0) as c FROM invitados WHERE evento_id = ?').get(eventoId) as { c: number }
    ).c;

    if (actuales + body.contador > ev.cupo_maximo) {
      res.status(400).json({ error: `Solo quedan ${Math.max(0, ev.cupo_maximo - actuales)} cupos disponibles.` });
      return;
    }

    let total = ev.precio * body.contador;
    if (body.cupon?.trim().toUpperCase() === 'CHICANI10') {
      total = Math.round(total * 0.9 * 100) / 100;
    }

    const codigo = `CHI-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const payment = await processRedEnlacePayment({
      numero: body.numero,
      titular: body.titular,
      exp: body.exp,
      cvv: body.cvv,
      monto: total,
      referencia: codigo,
    });

    const info = db
      .prepare(
        `INSERT INTO invitados (usuario_id, evento_id, contador, codigo_asistencia, metodo_pago, estado_pago, total_pagado, cupon)
         VALUES (?, ?, ?, ?, 'tarjeta', 'pagado', ?, ?)`
      )
      .run(req.authUser!.id, eventoId, body.contador, codigo, total, body.cupon ?? null);

    res.status(201).json({
      id: info.lastInsertRowid,
      ok: true,
      codigo_asistencia: codigo,
      total_pagado: total,
      contador: body.contador,
      estado_pago: 'pagado',
      transactionId: payment.transactionId,
    });
  } catch (err: any) {
    if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Ya estás inscrito en este evento' });
      return;
    }
    next(err);
  }
});

// [LÓGICA] Cancelar inscripción
eventsRouter.delete('/events/:id/attend', verifyFirebaseToken, requireRole('user', 'editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  db.prepare('DELETE FROM invitados WHERE usuario_id = ? AND evento_id = ?').run(req.authUser!.id, eventoId);
  res.json({ ok: true });
});

// [LÓGICA] Restar -1 inscrito manual desde el panel admin
eventsRouter.post('/events/:id/remove-guest', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const existing = db
    .prepare('SELECT id, contador FROM invitados WHERE evento_id = ? ORDER BY id DESC LIMIT 1')
    .get(eventoId) as { id: number; contador: number } | undefined;

  if (existing) {
    if (existing.contador > 1) {
      db.prepare('UPDATE invitados SET contador = contador - 1 WHERE id = ?').run(existing.id);
    } else {
      db.prepare('DELETE FROM invitados WHERE id = ?').run(existing.id);
    }
  }
  res.json({ ok: true });
});

// [LÓGICA] Sumar +1 inscrito manual desde el panel admin
eventsRouter.post('/events/:id/add-guest', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const existing = db
    .prepare('SELECT id, contador FROM invitados WHERE usuario_id = ? AND evento_id = ?')
    .get(req.authUser!.id, eventoId) as { id: number; contador: number } | undefined;

  if (existing) {
    db.prepare('UPDATE invitados SET contador = contador + 1 WHERE id = ?').run(existing.id);
  } else {
    db.prepare("INSERT INTO invitados (usuario_id, evento_id, contador, metodo_pago, estado_pago) VALUES (?, ?, 1, 'manual', 'pagado')").run(
      req.authUser!.id,
      eventoId
    );
  }
  res.json({ ok: true });
});

// [LÓGICA] Restar -1 inscrito manual desde el panel admin
eventsRouter.post('/events/:id/remove-guest', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const existing = db
    .prepare('SELECT id, contador FROM invitados WHERE evento_id = ? ORDER BY id DESC LIMIT 1')
    .get(eventoId) as { id: number; contador: number } | undefined;

  if (existing) {
    if (existing.contador > 1) {
      db.prepare('UPDATE invitados SET contador = contador - 1 WHERE id = ?').run(existing.id);
    } else {
      db.prepare('DELETE FROM invitados WHERE id = ?').run(existing.id);
    }
  }
  res.json({ ok: true });
});

// [LÓGICA] Lista de invitados de un evento (editor/admin)
eventsRouter.get('/events/:id/guests', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const guests = db
    .prepare(
      `SELECT i.id, i.contador, i.asistio, i.codigo_asistencia, i.metodo_pago, i.estado_pago, i.total_pagado, i.fecha, u.nombre, u.email, u.avatar
       FROM invitados i JOIN usuarios u ON u.id = i.usuario_id
       WHERE i.evento_id = ? ORDER BY i.fecha DESC`
    )
    .all(eventoId);
  res.json({ guests });
});

// [LÓGICA] Aprobar pago de un invitado (editor/admin)
eventsRouter.patch('/guests/:id/approve', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare("UPDATE invitados SET estado_pago = 'pagado' WHERE id = ?").run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Invitado no encontrado' });
    return;
  }
  res.json({ ok: true, estado_pago: 'pagado' });
});

// [LÓGICA] Marcar asistencia de invitado (editor/admin)
eventsRouter.patch('/guests/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const asistio = z.number().int().min(0).max(1).parse(req.body?.asistio);
  const info = db.prepare('UPDATE invitados SET asistio = ? WHERE id = ?').run(asistio, id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Invitado no encontrado' });
    return;
  }
  res.json({ ok: true, asistio });
});

// [LÓGICA] Calificar evento (1 a 5 estrellas, sin duplicados)
eventsRouter.post('/events/:id/rating', verifyFirebaseToken, requireRole('user', 'editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const data = z
    .object({
      puntuacion: z.number().int().min(1).max(5),
      comentario: z.string().max(500).optional().nullable(),
    })
    .parse(req.body);

  try {
    const info = db
      .prepare('INSERT INTO rating (usuario_id, evento_id, puntuacion, comentario) VALUES (?, ?, ?, ?)')
      .run(req.authUser!.id, eventoId, data.puntuacion, data.comentario ?? null);
    res.status(201).json({ id: info.lastInsertRowid, ok: true });
  } catch (err: any) {
    if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Ya calificaste este evento' });
      return;
    }
    throw err;
  }
});

eventsRouter.get('/events/:id/rating', (req, res) => {
  const eventoId = Number(req.params.id);
  const ratings = db
    .prepare(
      `SELECT r.id, r.puntuacion, r.comentario, r.fecha, u.nombre as usuario_nombre, u.avatar as usuario_avatar
       FROM rating r JOIN usuarios u ON u.id = r.usuario_id
       WHERE r.evento_id = ? ORDER BY r.fecha DESC`
    )
    .all(eventoId);
  res.json({ ratings });
});

// [LÓGICA] Ítems recomendados ("Qué llevar") por evento
eventsRouter.get('/events/:id/items', (req, res) => {
  const eventoId = Number(req.params.id);
  const items = db.prepare('SELECT * FROM items_evento WHERE evento_id = ? ORDER BY id ASC').all(eventoId);
  res.json({ items });
});

eventsRouter.post('/events/:id/items', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const data = z
    .object({
      nombre: z.string().min(2).max(100),
      detalle: z.string().min(2).max(200),
      imagen: z.string().max(400).optional().nullable(),
      obligatorio: z.number().int().min(0).max(1).default(1),
    })
    .parse(req.body);

  const info = db
    .prepare('INSERT INTO items_evento (evento_id, nombre, detalle, imagen, obligatorio) VALUES (?, ?, ?, ?, ?)')
    .run(eventoId, data.nombre, data.detalle, data.imagen ?? null, data.obligatorio);

  const item = db.prepare('SELECT * FROM items_evento WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ item });
});

eventsRouter.delete('/items/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM items_evento WHERE id = ?').run(id);
  res.json({ ok: true });
});

// [LÓGICA] Restar -1 inscrito manual desde el panel admin
eventsRouter.post('/events/:id/remove-guest', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const eventoId = Number(req.params.id);
  const existing = db
    .prepare('SELECT id, contador FROM invitados WHERE evento_id = ? ORDER BY id DESC LIMIT 1')
    .get(eventoId) as { id: number; contador: number } | undefined;

  if (existing) {
    if (existing.contador > 1) {
      db.prepare('UPDATE invitados SET contador = contador - 1 WHERE id = ?').run(existing.id);
    } else {
      db.prepare('DELETE FROM invitados WHERE id = ?').run(existing.id);
    }
  }
  res.json({ ok: true });
});

// [LÓGICA] Categorías administrables
eventsRouter.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categorias ORDER BY nombre ASC').all();
  res.json({ categories });
});

eventsRouter.post('/categories', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const { nombre } = z.object({ nombre: z.string().min(2).max(50) }).parse(req.body);
  db.prepare('INSERT OR IGNORE INTO categorias (nombre) VALUES (?)').run(nombre.trim());
  const cat = db.prepare('SELECT * FROM categorias WHERE nombre = ?').get(nombre.trim());
  res.status(201).json({ category: cat });
});

// [LÓGICA] Guardar o borrar imagen QR de pago para una categoría
eventsRouter.patch('/categories/:id/qr', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const { qr_url } = z.object({ qr_url: z.string().max(400).nullable() }).parse(req.body);
  db.prepare('UPDATE categorias SET qr_url = ? WHERE id = ?').run(qr_url, id);
  const cat = db.prepare('SELECT * FROM categorias WHERE id = ?').get(id);
  res.json({ category: cat });
});

// [LÓGICA] Catálogo maestro de ítems de mochila
eventsRouter.get('/catalog-items', (_req, res) => {
  const items = db.prepare('SELECT * FROM catalogo_items ORDER BY nombre ASC').all();
  res.json({ items });
});

eventsRouter.post('/catalog-items', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const data = z
    .object({
      nombre: z.string().min(2).max(80),
      detalle: z.string().min(2).max(160),
      imagen: z.string().max(400).optional().nullable(),
    })
    .parse(req.body);

  db.prepare('INSERT OR IGNORE INTO catalogo_items (nombre, detalle, imagen) VALUES (?, ?, ?)').run(
    data.nombre.trim(),
    data.detalle.trim(),
    data.imagen ?? null
  );
  const item = db.prepare('SELECT * FROM catalogo_items WHERE nombre = ?').get(data.nombre.trim());
  res.status(201).json({ item });
});

// [LÓGICA] Actualizar imagen o detalle de un ítem del catálogo
eventsRouter.patch('/catalog-items/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const data = z
    .object({
      nombre: z.string().min(2).max(80).optional(),
      detalle: z.string().min(2).max(160).optional(),
      imagen: z.string().max(400).optional().nullable(),
    })
    .parse(req.body);

  db.prepare(
    `UPDATE catalogo_items SET
      nombre = COALESCE(?, nombre),
      detalle = COALESCE(?, detalle),
      imagen = COALESCE(?, imagen)
     WHERE id = ?`
  ).run(data.nombre ?? null, data.detalle ?? null, data.imagen ?? null, id);

  const item = db.prepare('SELECT * FROM catalogo_items WHERE id = ?').get(id);
  res.json({ item });
});
