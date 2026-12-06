// [SECCIÓN] Pruebas de integración para API y SQLite
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/index.js';
import { runSeed } from '../src/db/seed.js';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.DB_PATH = ':memory:';
  app = createApp();
  runSeed();
});

describe('Chicani API', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/events devuelve eventos del seed', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.events.length).toBeGreaterThanOrEqual(3);
  });

  it('GET /api/news devuelve noticias del seed', async () => {
    const res = await request(app).get('/api/news');
    expect(res.status).toBe(200);
    expect(res.body.news.length).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/contact guarda mensaje válido', async () => {
    const res = await request(app).post('/api/contact').send({
      nombre: 'Ana Prueba',
      email: 'ana@example.com',
      mensaje: 'Quisiera reservar para el domingo.',
    });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
  });

  it('POST /api/events sin token devuelve 401', async () => {
    const res = await request(app).post('/api/events').send({ nombre: 'Test' });
    expect(res.status).toBe(401);
  });
});
