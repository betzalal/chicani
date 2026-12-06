-- [SECCIÓN] Configuración SQLite
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- [SECCIÓN] Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  nombre TEXT,
  avatar TEXT,
  proveedor TEXT DEFAULT 'password',
  rol TEXT NOT NULL DEFAULT 'user' CHECK (rol IN ('user', 'editor', 'admin')),
  suscrito_newsletter INTEGER NOT NULL DEFAULT 1,
  activo INTEGER NOT NULL DEFAULT 1,
  fecha_ingreso TEXT NOT NULL DEFAULT (datetime('now'))
);

-- [SECCIÓN] Tabla de eventos y actividades
CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'Naturaleza',
  fecha TEXT NOT NULL,
  detalle TEXT NOT NULL CHECK (length(detalle) <= 90),
  contexto TEXT NOT NULL CHECK (length(contexto) BETWEEN 1 AND 5000),
  imagenes TEXT NOT NULL DEFAULT '[]',
  mensaje TEXT,
  precio REAL NOT NULL DEFAULT 0,
  cupo_maximo INTEGER NOT NULL DEFAULT 40,
  incluye_pago TEXT,
  es_principal INTEGER NOT NULL DEFAULT 0,
  creado_por INTEGER REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

-- [SECCIÓN] Tabla de noticias y blog
CREATE TABLE IF NOT EXISTS noticias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  nota TEXT NOT NULL CHECK (length(nota) <= 90),
  noticia TEXT NOT NULL CHECK (length(noticia) <= 2000),
  link TEXT,
  imagenes TEXT NOT NULL DEFAULT '[]',
  creado_por INTEGER REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

-- [SECCIÓN] Tabla de invitados / asistentes a eventos
CREATE TABLE IF NOT EXISTS invitados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
  contador INTEGER NOT NULL DEFAULT 1,
  asistio INTEGER NOT NULL DEFAULT 0,
  codigo_asistencia TEXT,
  metodo_pago TEXT DEFAULT 'qr',
  estado_pago TEXT NOT NULL DEFAULT 'pendiente',
  total_pagado REAL NOT NULL DEFAULT 0,
  cupon TEXT,
  fecha TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (usuario_id, evento_id)
);

-- [SECCIÓN] Tabla de calificaciones (rating)
CREATE TABLE IF NOT EXISTS rating (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
  puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario TEXT,
  fecha TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (usuario_id, evento_id)
);

-- [SECCIÓN] Tabla de redes sociales
CREATE TABLE IF NOT EXISTS redes_sociales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  url TEXT NOT NULL,
  icono TEXT,
  orden INTEGER DEFAULT 0
);

-- [SECCIÓN] Tabla de mensajes de contacto
CREATE TABLE IF NOT EXISTS contactos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  fecha TEXT NOT NULL DEFAULT (datetime('now'))
);

-- [SECCIÓN] Tabla de bajas de usuarios
CREATE TABLE IF NOT EXISTS bajas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  motivo TEXT NOT NULL,
  fecha TEXT NOT NULL DEFAULT (datetime('now'))
);

-- [SECCIÓN] Tabla de ítems recomendados por evento (Qué llevar)
CREATE TABLE IF NOT EXISTS items_evento (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  detalle TEXT NOT NULL,
  imagen TEXT,
  obligatorio INTEGER NOT NULL DEFAULT 1
);

-- [SECCIÓN] Categorías de eventos (administrables)
CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT UNIQUE NOT NULL
);

-- [SECCIÓN] Catálogo maestro de ítems de mochila (reutilizables)
CREATE TABLE IF NOT EXISTS catalogo_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT UNIQUE NOT NULL,
  detalle TEXT NOT NULL,
  imagen TEXT
);

-- [SECCIÓN] Rutas "Cómo llegar" a Chicani
CREATE TABLE IF NOT EXISTS rutas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL,
  modo TEXT NOT NULL CHECK (modo IN ('pie','bici','auto')),
  resumen TEXT NOT NULL CHECK (length(resumen) <= 120),
  descripcion TEXT NOT NULL CHECK (length(descripcion) <= 2000),
  dificultad TEXT NOT NULL DEFAULT 'media' CHECK (dificultad IN ('facil','media','dificil','experta')),
  distancia_km REAL,
  duracion_min INTEGER,
  desnivel_sube_m INTEGER,
  desnivel_baja_m INTEGER,
  alt_max_m INTEGER,
  alt_min_m INTEGER,
  trazo TEXT NOT NULL,
  gpx_url TEXT,
  imagen TEXT,
  mejor_epoca TEXT,
  advertencias TEXT,
  destacada INTEGER NOT NULL DEFAULT 0,
  publicada INTEGER NOT NULL DEFAULT 1,
  orden INTEGER NOT NULL DEFAULT 0,
  creado_por INTEGER REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ruta_puntos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ruta_id INTEGER NOT NULL REFERENCES rutas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('inicio','mirador','agua','descanso','comida','peligro','foto','llegada')),
  nombre TEXT NOT NULL,
  descripcion TEXT CHECK (length(descripcion) <= 300),
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  imagen TEXT,
  orden INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_rutas_modo ON rutas(modo, publicada);
CREATE INDEX IF NOT EXISTS idx_puntos_ruta ON ruta_puntos(ruta_id);

CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos(fecha);
CREATE INDEX IF NOT EXISTS idx_noticias_fecha ON noticias(creado_en);
