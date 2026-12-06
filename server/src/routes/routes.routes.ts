// [SECCIÓN] Rutas de acceso "Cómo llegar" a Chicani (/api/routes)
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { requireRole } from '../middleware/requireRole.js';

export const routesRouter = Router();

// [LÓGICA] Listar rutas publicadas (con trazo simplificado para dibujar todas juntas)
routesRouter.get('/routes', (req, res) => {
  const modo = typeof req.query.modo === 'string' ? req.query.modo.trim() : '';
  const validModo = ['pie', 'bici', 'auto'].includes(modo);
  const sql = `
    SELECT id, slug, nombre, modo, resumen, dificultad, distancia_km, duracion_min,
           desnivel_sube_m, desnivel_baja_m, alt_max_m, alt_min_m, trazo, imagen, mejor_epoca, advertencias, destacada
    FROM rutas
    WHERE publicada = 1 ${validModo ? 'AND modo = ?' : ''}
    ORDER BY orden ASC, id ASC
  `;
  const rows = (validModo ? db.prepare(sql).all(modo) : db.prepare(sql).all()) as any[];
  res.json({
    routes: rows.map((r) => ({ ...r, trazo: JSON.parse(r.trazo || '[]') })),
  });
});

// [LÓGICA] Detalle de una ruta con puntos de interés
routesRouter.get('/routes/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM rutas WHERE slug = ?').get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Ruta no encontrada' });
    return;
  }
  const puntos = db.prepare('SELECT * FROM ruta_puntos WHERE ruta_id = ? ORDER BY orden ASC').all(row.id);
  res.json({ route: { ...row, trazo: JSON.parse(row.trazo || '[]') }, puntos });
});

// [LÓGICA] Descargar GPX generado desde el trazo
routesRouter.get('/routes/:slug/gpx', (req, res) => {
  const row = db.prepare('SELECT nombre, slug, trazo FROM rutas WHERE slug = ?').get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Ruta no encontrada' });
    return;
  }
  const coords = JSON.parse(row.trazo || '[]') as Array<[number, number, number?]>;
  const trkpts = coords
    .map(([lng, lat, ele]) => `      <trkpt lat="${lat}" lon="${lng}">${ele ? `<ele>${ele}</ele>` : ''}</trkpt>`)
    .join('\n');

  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Chicani - El Santuario de Eucaliptos">
  <trk><name>${row.nombre}</name><trkseg>
${trkpts}
  </trkseg></trk>
</gpx>`;

  res.setHeader('Content-Type', 'application/gpx+xml');
  res.setHeader('Content-Disposition', `attachment; filename="${row.slug}.gpx"`);
  res.send(gpx);
});

const routeSchema = z.object({
  slug: z.string().min(2).max(100),
  nombre: z.string().min(3).max(120),
  modo: z.enum(['pie', 'bici', 'auto']),
  resumen: z.string().min(5).max(120),
  descripcion: z.string().min(5).max(2000),
  dificultad: z.enum(['facil', 'media', 'dificil', 'experta']).default('media'),
  distancia_km: z.number().min(0).default(0),
  duracion_min: z.number().int().min(1).default(30),
  desnivel_sube_m: z.number().int().default(0),
  desnivel_baja_m: z.number().int().default(0),
  trazo: z.array(z.array(z.number())).min(2),
  imagen: z.string().optional().nullable(),
  mejor_epoca: z.string().optional().nullable(),
  advertencias: z.string().optional().nullable(),
  publicada: z.number().int().min(0).max(1).default(1),
});

routesRouter.post('/routes', verifyFirebaseToken, requireRole('editor', 'admin'), (req, res) => {
  const d = routeSchema.parse(req.body);
  const info = db
    .prepare(
      `INSERT INTO rutas (slug, nombre, modo, resumen, descripcion, dificultad, distancia_km, duracion_min, desnivel_sube_m, desnivel_baja_m, trazo, imagen, mejor_epoca, advertencias, publicada, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.slug, d.nombre, d.modo, d.resumen, d.descripcion, d.dificultad,
      d.distancia_km, d.duracion_min, d.desnivel_sube_m, d.desnivel_baja_m,
      JSON.stringify(d.trazo), d.imagen ?? null, d.mejor_epoca ?? null, d.advertencias ?? null,
      d.publicada, req.authUser!.id
    );
  const created = db.prepare('SELECT * FROM rutas WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ route: created });
});
