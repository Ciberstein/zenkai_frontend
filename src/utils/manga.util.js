// Utilidades de manga. Los datos vienen del espejo local de MyAnimeList (ver backend: manga.models).

export const title = (manga) => manga?.titleEnglish ?? manga?.title_english ?? manga?.title ?? '';

export const image = (manga) => manga?.image ?? '/images/placeholder.png';

export const malId = (manga) => manga?.mal_id ?? manga?.malId;

// Capitulo 12 → "12"; 7.5 → "7.5".
export const chapterLabel = (number) => `Cap. ${Number(number)}`;

export const STATUS_LABEL = {
  Publishing: 'En publicación',
  Finished: 'Finalizado',
  'On Hiatus': 'En pausa',
  Discontinued: 'Discontinuado',
  'Not yet published': 'Próximamente',
};

export const LIST_STATUS = [
  { value: 'reading', label: 'Leyendo' },
  { value: 'planned', label: 'Planeado' },
  { value: 'completed', label: 'Completado' },
  { value: 'on_hold', label: 'En pausa' },
  { value: 'dropped', label: 'Abandonado' },
];

// Sentido de lectura: lo que elige el usuario o, por defecto, el de la obra (manga: derecha a izquierda).
export const DIRECTIONS = { rtl: 'Derecha a izquierda', ltr: 'Izquierda a derecha' };

// Hora local en la que se renueva el cupo diario (00:00 UTC).
export const limitReset = () => {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return next.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
};

export const untilDate = (value) =>
  value ? new Date(value).toLocaleDateString('es', { day: 'numeric', month: 'long' }) : null;
