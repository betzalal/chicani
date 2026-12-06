// [SECCIÓN] Servidor principal Express de Chicani
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb } from './db/connection.js';
import { initFirebaseAdmin } from './middleware/verifyFirebaseToken.js';
import { errorHandler } from './middleware/errors.js';
import { publicRouter } from './routes/public.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { eventsRouter } from './routes/events.routes.js';
import { newsRouter } from './routes/news.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { routesRouter } from './routes/routes.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  initDb();
  initFirebaseAdmin();

  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    })
  );
  app.use(cors({ origin: corsOrigin.split(',').map((s) => s.trim()), credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  // [LÓGICA] Rate limit en endpoints sensibles
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60 });
  app.use('/api/auth', limiter);
  app.use('/api/contact', limiter);
  app.use('/api/newsletter', limiter);

  // [LÓGICA] Archivos estáticos subidos
  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  // [LÓGICA] Rutas API
  app.use('/api', publicRouter);
  app.use('/api', authRouter);
  app.use('/api', eventsRouter);
  app.use('/api', newsRouter);
  app.use('/api', adminRouter);
  app.use('/api', routesRouter);

  app.use(errorHandler);
  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT || 3000);
  const app = createApp();
  app.listen(port, () => {
    console.log(`[Chicani API] Escuchando en http://localhost:${port}`);
  });
}
