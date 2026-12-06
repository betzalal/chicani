// [SECCIÓN] Inicialización de Firebase Admin y verificación de token Bearer
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../db/connection.js';

let firebaseReady = false;

export function initFirebaseAdmin(): void {
  if (getApps().length > 0) {
    firebaseReady = true;
    return;
  }
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './secrets/firebase-admin.json';
  const resolved = path.resolve(credPath);
  if (fs.existsSync(resolved)) {
    const serviceAccount = JSON.parse(fs.readFileSync(resolved, 'utf-8'));
    initializeApp({
      credential: cert(serviceAccount),
    });
    firebaseReady = true;
  } else {
    console.warn('[WARN] No se encontró firebase-admin.json en:', resolved);
  }
}

export interface AuthUser {
  id: number;
  firebase_uid: string;
  email: string;
  nombre: string | null;
  avatar: string | null;
  rol: 'user' | 'editor' | 'admin';
  activo: number;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
      firebaseDecoded?: DecodedIdToken;
    }
  }
}

// [LÓGICA] Middleware que verifica el token de Firebase y adjunta el usuario de SQLite
export async function verifyFirebaseToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  // [TODO] Quitar DEV_ADMIN_BYPASS antes de producción
  if (process.env.NODE_ENV !== 'test' && process.env.DEV_ADMIN_BYPASS === 'true' && !req.headers.authorization) {
    const adminEmail = process.env.ADMIN_EMAIL || 'xophera@gmail.com';
    const devAdmin = db
      .prepare('SELECT id, firebase_uid, email, nombre, avatar, rol, activo FROM usuarios WHERE email = ?')
      .get(adminEmail) as AuthUser | undefined;
    if (devAdmin) {
      req.authUser = devAdmin;
      next();
      return;
    }
  }

  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token no proporcionado' });
    return;
  }

  const token = header.slice(7).trim();
  if (!firebaseReady) {
    res.status(503).json({ error: 'Servicio de autenticación no inicializado' });
    return;
  }

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.firebaseDecoded = decoded;

    const user = db
      .prepare('SELECT id, firebase_uid, email, nombre, avatar, rol, activo FROM usuarios WHERE firebase_uid = ?')
      .get(decoded.uid) as AuthUser | undefined;

    if (user && user.activo === 0) {
      res.status(403).json({ error: 'Cuenta desactivada' });
      return;
    }

    req.authUser = user;
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}
