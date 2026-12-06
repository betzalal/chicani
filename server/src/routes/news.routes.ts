// [SECCIÓN] Rutas de noticias y blog (/api/news)
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { requireRole } from '../middleware/requireRole.js';

export const newsRouter = Router();

const newsSchema = z.object({
  titulo: z.string().min(3).max(140),
  nota: z.string().min(5).max(90),
  noticia: z.string().min(10).max(2000),
  link: z.string().max(300).optional().nullable(),
  imagenes: z.array(z.string()).default([]),
});

newsRouter.get('/news', (_req, res) => {
  const rows = db.prepare('SELECT * FROM noticias ORDER BY creado_en DESC').all() as any[];
  res.json({
    news: rows.map((r) => ({ ...r, imagenes: JSON.parse(r.imagenes || '[]') })),
  });
});

newsRouter.get('/news/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM noticias WHERE id = ?').get(id) as any;
  if (!row) {
    res.status(404).json({ error: 'Noticia no encontrada' });
    return;
  }
  res.json({ news: { ...row, imagenes: JSON.parse(row.imagenes || '[]') } });
});

newsRouter.post('/news', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const data = newsSchema.parse(req.body);
  const info = db
    .prepare(
      `INSERT INTO noticias (titulo, nota, noticia, link, imagenes, creado_por)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(data.titulo, data.nota, data.noticia, data.link ?? '', JSON.stringify(data.imagenes), req.authUser!.id);
  const created = db.prepare('SELECT * FROM noticias WHERE id = ?').get(info.lastInsertRowid) as any;
  res.status(201).json({ news: { ...created, imagenes: JSON.parse(created.imagenes || '[]') } });
});

newsRouter.put('/news/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const data = newsSchema.partial().parse(req.body);
  const existing = db.prepare('SELECT * FROM noticias WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Noticia no encontrada' });
    return;
  }
  db.prepare(
    `UPDATE noticias SET
      titulo = COALESCE(?, titulo),
      nota = COALESCE(?, nota),
      noticia = COALESCE(?, noticia),
      link = COALESCE(?, link),
      imagenes = COALESCE(?, imagenes)
     WHERE id = ?`
  ).run(
    data.titulo ?? null,
    data.nota ?? null,
    data.noticia ?? null,
    data.link ?? null,
    data.imagenes ? JSON.stringify(data.imagenes) : null,
    id
  );
  const updated = db.prepare('SELECT * FROM noticias WHERE id = ?').get(id) as any;
  res.json({ news: { ...updated, imagenes: JSON.parse(updated.imagenes || '[]') } });
});

newsRouter.delete('/news/:id', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM noticias WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Noticia no encontrada' });
    return;
  }
  res.json({ ok: true });
});
