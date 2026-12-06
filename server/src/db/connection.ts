// [SECCIÓN] Conexión a SQLite con better-sqlite3
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.resolve(__dirname, '../../chicani.db');

export const db = new Database(dbPath);

// [LÓGICA] Inicializar esquema y migrar columnas nuevas si la BD ya existía
export function initDb(): void {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);

  const migrations = [
    'ALTER TABLE eventos ADD COLUMN precio REAL NOT NULL DEFAULT 0',
    'ALTER TABLE eventos ADD COLUMN cupo_maximo INTEGER NOT NULL DEFAULT 40',
    'ALTER TABLE eventos ADD COLUMN incluye_pago TEXT',
    'ALTER TABLE eventos ADD COLUMN es_principal INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE categorias ADD COLUMN qr_url TEXT',
    'ALTER TABLE invitados ADD COLUMN codigo_asistencia TEXT',
    "ALTER TABLE invitados ADD COLUMN metodo_pago TEXT DEFAULT 'qr'",
    "ALTER TABLE invitados ADD COLUMN estado_pago TEXT NOT NULL DEFAULT 'pendiente'",
    'ALTER TABLE invitados ADD COLUMN total_pagado REAL DEFAULT 0',
    'ALTER TABLE invitados ADD COLUMN cupon TEXT',
  ];
  for (const sql of migrations) {
    try {
      db.exec(sql);
    } catch {
      // La columna ya existe
    }
  }
}
