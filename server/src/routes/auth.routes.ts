// [SECCIÓN] Rutas de autenticación y perfil (/api/auth/sync, /api/me)
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

export const authRouter = Router();

// [LÓGICA] Sincroniza el usuario de Firebase con SQLite en su primer ingreso
authRouter.post('/auth/sync', verifyFirebaseToken, (req, res) => {
  const decoded = req.firebaseDecoded!;
  const email = decoded.email;
  if (!email) {
    res.status(400).json({ error: 'El token de Firebase no incluye correo electrónico' });
    return;
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'xophera@gmail.com').toLowerCase();
  const existing = db
    .prepare('SELECT id, firebase_uid, email, nombre, avatar, proveedor, rol, suscrito_newsletter, activo, fecha_ingreso FROM usuarios WHERE firebase_uid = ? OR email = ?')
    .get(decoded.uid, email) as Record<string, unknown> | undefined;

  if (existing) {
    if (existing.activo === 0) {
      res.status(403).json({ error: 'Tu cuenta fue dada de baja' });
      return;
    }
    // Actualizar firebase_uid si entró antes por seed
    if (existing.firebase_uid !== decoded.uid) {
      db.prepare('UPDATE usuarios SET firebase_uid = ?, avatar = COALESCE(?, avatar) WHERE id = ?')
        .run(decoded.uid, decoded.picture ?? null, existing.id);
    }
    const updated = db
      .prepare('SELECT id, firebase_uid, email, nombre, avatar, proveedor, rol, suscrito_newsletter, fecha_ingreso FROM usuarios WHERE id = ?')
      .get(existing.id);
    res.json({ user: updated });
    return;
  }

  const rol = email.toLowerCase() === adminEmail ? 'admin' : 'user';
  const proveedor = decoded.firebase?.sign_in_provider === 'google.com' ? 'google' : 'password';
  const nombre = decoded.name || email.split('@')[0];
  const avatar = decoded.picture || null;

  const info = db
    .prepare(
      `INSERT INTO usuarios (firebase_uid, email, nombre, avatar, proveedor, rol)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(decoded.uid, email, nombre, avatar, proveedor, rol);

  const created = db
    .prepare('SELECT id, firebase_uid, email, nombre, avatar, proveedor, rol, suscrito_newsletter, fecha_ingreso FROM usuarios WHERE id = ?')
    .get(info.lastInsertRowid);

  res.status(201).json({ user: created });
});

// [LÓGICA] Obtener perfil propio
authRouter.get('/me', verifyFirebaseToken, (req, res) => {
  if (!req.authUser) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }
  const misEventos = db
    .prepare(
      `SELECT e.id, e.nombre, e.fecha, e.categoria, i.asistio, i.contador, i.estado_pago, i.codigo_asistencia
       FROM invitados i JOIN eventos e ON e.id = i.evento_id
       WHERE i.usuario_id = ? ORDER BY e.fecha DESC`
    )
    .all(req.authUser.id);

  const misRatings = db
    .prepare(
      `SELECT r.id, r.evento_id, e.nombre as evento_nombre, r.puntuacion, r.comentario, r.fecha
       FROM rating r JOIN eventos e ON e.id = r.evento_id
       WHERE r.usuario_id = ? ORDER BY r.fecha DESC`
    )
    .all(req.authUser.id);

  res.json({ user: req.authUser, misEventos, misRatings });
});

const patchMeSchema = z.object({
  nombre: z.string().min(2).max(80).optional(),
  suscrito_newsletter: z.number().int().min(0).max(1).optional(),
});

// [LÓGICA] Actualizar perfil propio
authRouter.patch('/me', verifyFirebaseToken, (req, res) => {
  if (!req.authUser) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }
  const data = patchMeSchema.parse(req.body);
  db.prepare(
    `UPDATE usuarios
     SET nombre = COALESCE(?, nombre),
         suscrito_newsletter = COALESCE(?, suscrito_newsletter)
     WHERE id = ?`
  ).run(data.nombre ?? null, data.suscrito_newsletter ?? null, req.authUser.id);

  const updated = db
    .prepare('SELECT id, firebase_uid, email, nombre, avatar, proveedor, rol, suscrito_newsletter, fecha_ingreso FROM usuarios WHERE id = ?')
    .get(req.authUser.id);
  res.json({ user: updated });
});
