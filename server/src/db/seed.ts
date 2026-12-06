// [SECCIÓN] Datos iniciales (seed) para Chicani
import 'dotenv/config';
import { db, initDb } from './connection.js';

export function runSeed(): void {
  initDb();

  const adminEmail = process.env.ADMIN_EMAIL || 'xophera@gmail.com';

  // [LÓGICA] Usuario administrador inicial
  const existingAdmin = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(adminEmail) as { id: number } | undefined;
  let adminId: number;

  if (!existingAdmin) {
    const info = db
      .prepare(
        `INSERT INTO usuarios (firebase_uid, email, nombre, proveedor, rol)
         VALUES (?, ?, ?, 'google', 'admin')`
      )
      .run('seed-admin-uid', adminEmail, 'Administrador Chicani');
    adminId = Number(info.lastInsertRowid);
  } else {
    adminId = existingAdmin.id;
  }

  // [LÓGICA] 3 eventos de ejemplo
  const eventCount = (db.prepare('SELECT COUNT(*) as c FROM eventos').get() as { c: number }).c;
  if (eventCount === 0) {
    const insertEvent = db.prepare(
      `INSERT INTO eventos (nombre, categoria, fecha, detalle, contexto, imagenes, mensaje, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertEvent.run(
      'Caminata y Meditación al Amanecer',
      'Meditación',
      '2026-12-20 07:30',
      'Recorrido guiado por senderos de Chicani y sesión de respiración consciente.',
      'Te invitamos a desconectarte del ruido de la ciudad en nuestro espacio natural de Chicani, La Paz. Comenzaremos con una caminata suave entre eucaliptos y quebradas, seguida de una sesión de meditación guiada al aire libre y un desayuno campestre saludable.',
      JSON.stringify(['https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80']),
      'Traer ropa abrigada, mat de yoga y botella de agua.',
      adminId
    );
    insertEvent.run(
      'Encuentro de Yoga y Parrillada Campestre',
      'Parrilladas',
      '2026-12-27 10:00',
      'Clase de Hatha Yoga en la casa de campo seguida de almuerzo a la parrilla.',
      'Una jornada completa para compartir en comunidad. Por la mañana practicaremos yoga en el jardín principal con vista a las montañas de Chicani. Al mediodía disfrutaremos de una parrillada tradicional y música acústica en nuestras áreas de descanso.',
      JSON.stringify(['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=900&q=80']),
      'Apto para todo nivel. Cupos limitados.',
      adminId
    );
    insertEvent.run(
      'Taller de Conexión y Senderismo',
      'Senderismo',
      '2027-01-10 08:30',
      'Exploración de miradores naturales y taller grupal de bienestar.',
      'Recorreremos los senderos altos de Chicani para disfrutar de vistas panorámicas del valle. Al retornar a la casa de campo realizaremos un taller práctico de manejo del estrés y descanso profundo.',
      JSON.stringify(['https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&q=80']),
      'Calzado cómodo para caminata.',
      adminId
    );
  }

  // [LÓGICA] 3 noticias de ejemplo
  const newsCount = (db.prepare('SELECT COUNT(*) as c FROM noticias').get() as { c: number }).c;
  if (newsCount === 0) {
    const insertNews = db.prepare(
      `INSERT INTO noticias (titulo, nota, noticia, link, imagenes, creado_por)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertNews.run(
      'Inauguramos el nuevo mirador de meditación en Chicani',
      'Un espacio silencioso rodeado de naturaleza para nuestros talleres.',
      'Con mucha alegría compartimos que ya está listo nuestro nuevo mirador de madera y piedra en la parte alta de la propiedad. Este espacio fue diseñado especialmente para retiros de meditación, lectura y contemplación al atardecer en La Paz.',
      '',
      JSON.stringify(['https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80']),
      adminId
    );
    insertNews.run(
      'Resumen del último encuentro de yoga y descanso',
      'Más de 25 personas compartieron un domingo inolvidable en el campo.',
      'El pasado fin de semana recibimos a visitantes de toda La Paz para nuestra jornada de yoga y parrillada. Agradecemos a cada participante por su energía y por dejar su huella en nuestra casa de campo.',
      '',
      JSON.stringify(['https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&q=80']),
      adminId
    );
    insertNews.run(
      'Calendario de verano 2027: nuevas experiencias',
      'Se vienen talleres de fin de semana, fogatas y caminatas nocturnas.',
      'Estamos preparando una agenda especial para los próximos meses con actividades pensadas para familias, grupos de amigos y empresas que buscan un respiro natural cerca de la ciudad.',
      '',
      JSON.stringify(['https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&q=80']),
      adminId
    );
  }

  // [LÓGICA] Redes sociales de ejemplo
  const socialCount = (db.prepare('SELECT COUNT(*) as c FROM redes_sociales').get() as { c: number }).c;
  if (socialCount === 0) {
    const insertSocial = db.prepare(
      'INSERT INTO redes_sociales (nombre, url, icono, orden) VALUES (?, ?, ?, ?)'
    );
    insertSocial.run('Instagram', 'https://instagram.com/chicani.bo', 'instagram', 1);
    insertSocial.run('Facebook', 'https://www.facebook.com/santuarioeucaliptos.lp', 'facebook', 2);
    insertSocial.run('WhatsApp', 'https://wa.me/59176234192', 'message-circle', 3);
  }

  // [LÓGICA] Ítems de ejemplo para "Qué llevar" en el primer evento
  const itemsCount = (db.prepare('SELECT COUNT(*) as c FROM items_evento').get() as { c: number }).c;
  if (itemsCount === 0) {
    const firstEv = db.prepare('SELECT id FROM eventos ORDER BY id ASC LIMIT 1').get() as { id: number } | undefined;
    if (firstEv) {
      const insertItem = db.prepare(
        'INSERT INTO items_evento (evento_id, nombre, detalle, imagen, obligatorio) VALUES (?, ?, ?, ?, ?)'
      );
      insertItem.run(firstEv.id, 'Mochila cómoda (20L)', 'Ideal para llevar agua y abrigo ligero.', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80', 1);
      insertItem.run(firstEv.id, 'Linterna frontal o de mano', 'Útil si salimos al amanecer o atardecer.', 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&q=80', 1);
      insertItem.run(firstEv.id, 'Mat de yoga o manta', 'Para las sesiones de meditación en el jardín.', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&q=80', 1);
      insertItem.run(firstEv.id, 'Botella de agua (1.5L)', 'Mantente hidratado durante la caminata.', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80', 1);
    }
  }

  // [LÓGICA] Categorías iniciales
  const catCount = (db.prepare('SELECT COUNT(*) as c FROM categorias').get() as { c: number }).c;
  if (catCount === 0) {
    const insCat = db.prepare('INSERT OR IGNORE INTO categorias (nombre) VALUES (?)');
    ['Caminata', 'Meditación', 'Parrillada', 'Fiesta', 'Electrónica', 'Viajes San Pedro', 'Viajes Ancestrales', 'Yoga', 'Naturaleza'].forEach(
      (c) => insCat.run(c)
    );
  }

  // [LÓGICA] Catálogo maestro de ítems de mochila
  const catItemsCount = (db.prepare('SELECT COUNT(*) as c FROM catalogo_items').get() as { c: number }).c;
  if (catItemsCount === 0) {
    const insItem = db.prepare('INSERT OR IGNORE INTO catalogo_items (nombre, detalle, imagen) VALUES (?, ?, ?)');
    insItem.run('Polera', 'Polera cómoda y transpirable para caminar.', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80');
    insItem.run('Camisa', 'Camisa ligera de manga larga para el sol.', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80');
    insItem.run('Chamarra', 'Abrigo cortaviento para la tarde en Chicani.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80');
    insItem.run('Botella de agua', 'Mínimo 1.5L para mantenerte hidratado.', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80');
    insItem.run('Mat de yoga', 'Colchoneta para prácticas de yoga y meditación.', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&q=80');
    insItem.run('Manta', 'Manta ligera para descansar o meditar al aire libre.', 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=500&q=80');
    insItem.run('Linterna', 'Linterna frontal o de mano para el atardecer.', 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&q=80');
    insItem.run('Gorra', 'Protección solar para caminatas al aire libre.', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&q=80');
  }

  // [LÓGICA] Comentarios base de ejemplo
  const ratingCount = (db.prepare('SELECT COUNT(*) as c FROM rating').get() as { c: number }).c;
  if (ratingCount === 0) {
    const firstEv = db.prepare('SELECT id FROM eventos ORDER BY id ASC LIMIT 1').get() as { id: number } | undefined;
    if (firstEv) {
      db.prepare('INSERT OR IGNORE INTO rating (usuario_id, evento_id, puntuacion, comentario) VALUES (?, ?, ?, ?)').run(
        adminId,
        firstEv.id,
        5,
        'Excelente experiencia en Chicani, el amanecer entre los eucaliptos y la meditación fueron inolvidables.'
      );
    }
  }

  console.log('Seed completado correctamente.');
}

if (process.argv[1]?.includes('seed')) {
  runSeed();
}
