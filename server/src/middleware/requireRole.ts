// [SECCIÓN] Middleware de control de roles (user, editor, admin)
import type { Request, Response, NextFunction } from 'express';

export function requireRole(...roles: Array<'user' | 'editor' | 'admin'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Usuario no sincronizado en la base de datos' });
      return;
    }
    if (!roles.includes(req.authUser.rol)) {
      res.status(403).json({ error: 'No tienes permisos suficientes para esta acción' });
      return;
    }
    next();
  };
}
