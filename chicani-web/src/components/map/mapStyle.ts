// [SECCIÓN] Estilo del mapa satelital (Esri World Imagery) y colores por modo Chicani
export const CHICANI_COORDS: [number, number] = [-68.077998, -16.485487];

export const MODE_COLORS: Record<'pie' | 'bici' | 'auto', string> = {
  pie: '#C8702F',  // naranja tierra
  bici: '#3F7F55', // verde hoja
  auto: '#1F2A24', // tinta
};

export const SATELLITE_STYLE = {
  version: 8 as const,
  sources: {
    esri: {
      type: 'raster' as const,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      attribution: '© Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [
    {
      id: 'esri-satellite',
      type: 'raster' as const,
      source: 'esri',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};
