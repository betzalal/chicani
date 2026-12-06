// [SECCIÓN] Tipos de datos del dominio Chicani
export interface Usuario {
  id: number;
  firebase_uid: string;
  email: string;
  nombre: string | null;
  avatar: string | null;
  proveedor: string;
  rol: 'user' | 'editor' | 'admin';
  suscrito_newsletter: number;
  fecha_ingreso: string;
}

export interface Evento {
  id: number;
  nombre: string;
  categoria: string;
  fecha: string;
  detalle: string;
  contexto: string;
  imagenes: string[];
  mensaje?: string | null;
  precio?: number;
  cupo_maximo?: number;
  incluye_pago?: string | null;
  asistentes?: number;
  rating_promedio?: number | null;
  total_ratings?: number;
}

export interface Noticia {
  id: number;
  titulo: string;
  nota: string;
  noticia: string;
  link?: string | null;
  imagenes: string[];
  creado_en: string;
}

export interface RatingItem {
  id: number;
  puntuacion: number;
  comentario: string | null;
  fecha: string;
  usuario_nombre: string | null;
  usuario_avatar: string | null;
}

export interface RedSocial {
  id: number;
  nombre: string;
  url: string;
  icono: string;
}
