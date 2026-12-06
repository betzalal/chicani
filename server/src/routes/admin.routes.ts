// [SECCIÓN] Rutas de administración: usuarios, roles y subida de imágenes
import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db } from '../db/connection.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { requireRole } from '../middleware/requireRole.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});

export const adminRouter = Router();

// [LÓGICA] Listar usuarios (solo admin)
adminRouter.get('/users', verifyFirebaseToken, requireRole('admin'), (_req, res) => {
  const users = db
    .prepare('SELECT id, email, nombre, avatar, proveedor, rol, activo, fecha_ingreso FROM usuarios ORDER BY fecha_ingreso DESC')
    .all();
  res.json({ users });
});

// [LÓGICA] Cambiar rol de usuario (solo admin)
adminRouter.patch('/users/:id/role', verifyFirebaseToken, requireRole('admin'), (req, res) => {
  const id = Number(req.params.id);
  const { rol } = z.object({ rol: z.enum(['user', 'editor', 'admin']) }).parse(req.body);
  const info = db.prepare('UPDATE usuarios SET rol = ? WHERE id = ?').run(rol, id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }
  res.json({ ok: true, rol });
});

// [LÓGICA] Subir imagen y convertir a .webp (editor o admin)
adminRouter.post('/upload', verifyFirebaseToken, requireRole('editor', 'admin'), upload.single('image'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No se recibió ninguna imagen' });
    return;
  }
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const outPath = path.join(uploadsDir, filename);

  await sharp(req.file.buffer).resize(1400, 1000, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(outPath);

  res.status(201).json({ url: `/uploads/${filename}` });
});
