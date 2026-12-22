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

// ─── Idiomas ─────────────────────────────────────────────────────────────────
// Cada capitulo existe por idioma; el lector elige uno y se recuerda para la proxima vez.

export const DEFAULT_LANGUAGE = 'es';
const LANGUAGE_KEY = 'zk_manga_language';

// `label`: el nombre visible que se puso al subirlo; sin el, el del codigo.
export const languageName = (code, label) => {
  if (label && label.trim()) return label.trim();
  try {
    const name = new Intl.DisplayNames(['es'], { type: 'language' }).of(code);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : code;
  } catch { return code; }
};

export const storedLanguage = () => { try { return localStorage.getItem(LANGUAGE_KEY); } catch { return null; } };
export const rememberLanguage = (code) => { try { localStorage.setItem(LANGUAGE_KEY, code); } catch { /* sin almacenamiento */ } };

// Idioma con el que se abre una obra: el recordado si existe, si no el principal de la obra, si no español, si no el primero que haya.
export const pickLanguage = (languages, preferred = null) => {
  const saved = storedLanguage();
  if (saved && languages.includes(saved)) return saved;
  if (preferred && languages.includes(preferred)) return preferred;
  return languages.includes(DEFAULT_LANGUAGE) ? DEFAULT_LANGUAGE : (languages[0] ?? DEFAULT_LANGUAGE);
};

// Direccion del lector de un capitulo en un idioma ('?lang=' vacio = el que elija el servidor).
export const readPath = (malId, number, language, page) => {
  const query = new URLSearchParams();
  if (language) query.set('lang', language);
  if (page) query.set('page', page);
  const text = query.toString();
  return `/manga/${malId}/read/${number}${text ? `?${text}` : ''}`;
};

export const untilDate = (value) =>
  value ? new Date(value).toLocaleDateString('es', { day: 'numeric', month: 'long' }) : null;
