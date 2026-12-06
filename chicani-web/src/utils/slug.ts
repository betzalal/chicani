// [SECCIÓN] Utilidad para URLs amigables de eventos (nombre + id)
export function eventSlug(nombre: string, id: number): string {
  const base = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base || 'evento'}-${id}`;
}

export function extractEventId(param: string | string[] | undefined): number {
  const str = Array.isArray(param) ? param[0] : param;
  const last = String(str).split('-').pop();
  return Number(last);
}
