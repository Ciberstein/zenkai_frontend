import React from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { Context } from '../../../../context'
import manga_service from '../../../../services/manga.services'
import Icon from '../../../shared/Icon'
import Loader from '../../../shared/Loader'
import Select from '../../../material/Select'
import ReaderGate from './partials/ReaderGate'
import { DIRECTIONS, languageName, readPath, rememberLanguage } from '../../../../utils/manga.util'

// ─── Preferencias ─────────────────────────────────────────────────────────────

const STORAGE = 'zk_manga_reader';

// `direction`: 'ltr' (por defecto) | 'rtl'; `fit`: 'height' (pagina entera) | 'width' (a lo ancho, con scroll);
// `auto`: segundos que tarda la lectura automatica en pasar de pagina.
const DEFAULTS = { direction: 'ltr', fit: 'height', auto: 8 };
const AUTO_MIN = 2;
const AUTO_MAX = 30;

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    const auto = Number(saved?.auto);
    // 'auto' (el sentido de la obra) era el valor por defecto de antes y ya no existe: cualquier otro valor pasa a 'ltr'.
    const direction = saved?.direction === 'rtl' || saved?.direction === 'ltr' ? saved.direction : DEFAULTS.direction;
    return { ...DEFAULTS, ...saved, direction, auto: auto >= AUTO_MIN && auto <= AUTO_MAX ? auto : DEFAULTS.auto };
  } catch { return DEFAULTS; }
};

const SWIPE = 50;

// ─── MangaReaderPage ──────────────────────────────────────────────────────────

export const MangaReaderPage = () => {

  const { malId, number } = useParams();
  const [search] = useSearchParams();
  const lang = search.get('lang');   // idioma pedido en la direccion; sin el, el servidor elige
  const navigate = useNavigate();
  const { auth } = React.useContext(Context.Auth);

  const [chapter, setChapter] = React.useState(null);       // respuesta del servidor
  const [gate, setGate] = React.useState(null);              // 'login' | 'early' | 'limit' | 'missing'
  const [chapters, setChapters] = React.useState([]);        // para el selector
  const [index, setIndex] = React.useState(0);               // pagina actual (0 = primera)
  const [ended, setEnded] = React.useState(false);
  const [prefs, setPrefs] = React.useState(load);
  const [ui, setUi] = React.useState(true);
  const [panel, setPanel] = React.useState(false);
  const [fullscreen, setFullscreen] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);        // lectura automatica

  const scroller = React.useRef(null);
  const hideTimer = React.useRef(null);
  const touch = React.useRef(null);

  // ─── Carga del capitulo ─────────────────────────────────────────────────────

  React.useEffect(() => {
    let current = true;

    setChapter(null);
    setGate(null);
    setEnded(false);
    setIndex(0);

    manga_service.chapter(malId, number, lang).then((res) => {
      if (!current) return;

      if (res.error) {
        if (res.error.code === 'CHAPTER_LIMIT') setGate('limit');
        else if (res.error.status === 404) setGate('missing');
        else setGate('missing');
        return;
      }

      const data = res.data;
      if (data.locked) { setChapter(data); setGate(data.locked); return; }

      setChapter(data);

      // Donde empezar: la pagina de la URL, si no la que se dejo a medias, si no la primera.
      const last = data.pages.length - 1;
      const wanted = search.get('page');
      const saved = data.history && !data.history.completed ? data.history.page - 1 : 0;
      setIndex(Math.min(Math.max(wanted === 'last' ? last : wanted ? Number(wanted) - 1 : saved, 0), Math.max(last, 0)));
    });

    return () => { current = false; };
  }, [malId, number, lang, auth]);

  React.useEffect(() => {
    let current = true;
    manga_service.chapters(malId).then((res) => { if (current && res.data) setChapters(res.data); });
    return () => { current = false; };
  }, [malId]);

  const pages = React.useMemo(() => chapter?.pages ?? [], [chapter]);
  const rtl = prefs.direction === 'rtl';

  const update = (change) => setPrefs((prev) => {
    const next = { ...prev, ...change };
    localStorage.setItem(STORAGE, JSON.stringify(next));
    return next;
  });

  // ─── Navegacion ─────────────────────────────────────────────────────────────

  const toChapter = React.useCallback((target, last = false) => {
    if (target === null || target === undefined) return;
    navigate(readPath(malId, target, chapter?.language ?? lang, last ? 'last' : null));
  }, [malId, navigate, chapter?.language, lang]);

  const next = React.useCallback(() => {
    if (!pages.length) return;
    if (index < pages.length - 1) { setIndex(index + 1); return; }
    setEnded(true);
  }, [index, pages.length]);

  const previous = React.useCallback(() => {
    if (ended) { setEnded(false); return; }
    if (index > 0) { setIndex(index - 1); return; }
    toChapter(chapter?.previous, true);
  }, [ended, index, chapter, toChapter]);

  // Lectura automatica: pasa de pagina cada `prefs.auto` segundos (cualquier cambio de pagina reinicia la cuenta)
  // y se detiene sola al terminar el capitulo.
  React.useEffect(() => {
    if (!playing) return undefined;
    if (ended || gate || !pages.length) { setPlaying(false); return undefined; }

    const timer = setTimeout(next, prefs.auto * 1000);
    return () => clearTimeout(timer);
  }, [playing, ended, gate, pages.length, index, prefs.auto, next]);

  // Cada pagina nueva arranca arriba (en modo "a lo ancho" la pagina es mas alta que la pantalla).
  React.useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [index, chapter]);

  // Precarga de las siguientes paginas: pasar de una a otra no espera a la red.
  React.useEffect(() => {
    for (const page of pages.slice(index + 1, index + 3)) new Image().src = page.url;
  }, [index, pages]);

  // ─── Progreso ───────────────────────────────────────────────────────────────

  React.useEffect(() => {
    if (!auth || !pages.length || gate) return;

    const timer = setTimeout(() => {
      manga_service.progress({ malId: Number(malId), number: Number(number), language: chapter?.language, page: index + 1, pages: pages.length });
    }, 500);

    return () => clearTimeout(timer);
  }, [index, pages.length, auth, gate, malId, number, chapter?.language]);

  // ─── Teclado, pantalla completa y barras ────────────────────────────────────

  React.useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('input, select, textarea, [aria-haspopup], [role="listbox"]') && event.target.type !== 'range') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';

      if (event.key === forward || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)) { event.preventDefault(); next(); }
      else if (event.key === back || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey) || event.key === 'Backspace') { event.preventDefault(); previous(); }
      else if (event.key === 'Home') { setEnded(false); setIndex(0); }
      else if (event.key === 'End') { setEnded(false); setIndex(Math.max(pages.length - 1, 0)); }
      else if (event.key.toLowerCase() === 'p') setPlaying((prev) => !prev);
      else if (event.key.toLowerCase() === 'f') toggleFullscreen();
      else if (event.key.toLowerCase() === 'm') setUi((prev) => !prev);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  React.useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  // Con el raton, las barras aparecen al moverlo y se esconden solas.
  const wake = () => {
    setUi(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (!panel) setUi(false); }, 3000);
  };

  React.useEffect(() => () => clearTimeout(hideTimer.current), []);

  const onClick = (event) => {
    if (event.target.closest('[data-chrome]')) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;

    if (x < 0.3) (rtl ? next : previous)();
    else if (x > 0.7) (rtl ? previous : next)();
    else setUi((prev) => !prev);
  };

  const onTouchStart = (event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; };

  const onTouchEnd = (event) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;

    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;

    // Solo un gesto claramente horizontal; los verticales son para desplazar la pagina.
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    event.preventDefault();

    // Deslizar hacia la izquierda avanza si se lee de derecha a izquierda... y al reves.
    const toLeft = dx < 0;
    if (toLeft === rtl) next(); else previous();
  };

  // ─── Pantallas sin lector ───────────────────────────────────────────────────

  const title = chapter?.manga?.title ?? 'Manga';
  const label = chapter ? `Cap. ${Number(chapter.number)}` : `Cap. ${number}`;

  if (gate === 'missing') {
    return (
      <div className="grid min-h-dvh place-items-center bg-black px-5 text-center text-white">
        <div className="flex flex-col items-center gap-5">
          <h1 className="font-display-tight text-3xl font-bold">No encontramos este capítulo</h1>
          <Link to={`/manga/${malId}`} className="font-mono text-xs uppercase tracking-wider text-accent-text hover:underline">Volver a la obra</Link>
        </div>
      </div>
    )
  }

  if (gate) {
    return <ReaderGate kind={gate} mangaTitle={title} chapterLabel={label} malId={malId} earlyUntil={chapter?.earlyUntil} />;
  }

  if (!chapter) return <div className="grid min-h-dvh place-items-center bg-black"><Loader /></div>;

  const page = pages[index];
  const total = pages.length;
  const sorted = chapters.filter((item) => !item.early && item.language === chapter.language);
  const translations = chapter.translations ?? [];

  return (
    <div
      className="relative h-dvh select-none overflow-hidden bg-black text-white"
      onMouseMove={wake}
      onClick={onClick}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Pagina */}
      <div ref={scroller} className={clsx('flex size-full', prefs.fit === 'width' ? 'items-start overflow-y-auto' : 'items-center justify-center')}>
        {page && (
          <img
            key={page.url}
            src={page.url}
            alt={`Página ${index + 1} de ${total}`}
            draggable={false}
            width={page.width ?? undefined}
            height={page.height ?? undefined}
            className={prefs.fit === 'width' ? 'mx-auto h-auto w-full max-w-3xl' : 'max-h-dvh max-w-full object-contain'}
          />
        )}
      </div>

      {/* Barra superior */}
      <div
        data-chrome
        className={clsx('absolute inset-x-0 top-0 z-10 flex items-center gap-3 bg-linear-to-b from-black/85 to-transparent px-3 pb-8 pt-3 transition-opacity duration-300 sm:px-5', ui ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <Link to={`/manga/${malId}`} aria-label="Volver a la obra" className="grid size-10 shrink-0 place-items-center transition-colors hover:bg-white/15">
          <Icon name="arrow-left" className="size-5" />
        </Link>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate font-mono text-[11px] uppercase tracking-wider text-white/70">{label}{chapter.title ? ` · ${chapter.title}` : ''}</p>
        </div>

        {translations.length > 1 && (
          <div data-chrome onClick={(event) => event.stopPropagation()}>
            <Select
              size="md" className="min-w-32 max-w-40 bg-black/60" value={chapter.language}
              onChange={(value) => { rememberLanguage(value); navigate(readPath(malId, chapter.number, value)); }}
              data={translations.map((item) => ({ value: item.language, label: languageName(item.language, item.label) }))}
            />
          </div>
        )}

        {sorted.length > 1 && (
          <div data-chrome className="hidden sm:block" onClick={(event) => event.stopPropagation()}>
            <Select
              size="md" className="min-w-40 bg-black/60" value={String(chapter.number)}
              onChange={(value) => toChapter(value)}
              data={[...sorted].reverse().map((item) => ({ value: String(item.number), label: `Capítulo ${Number(item.number)}` }))}
            />
          </div>
        )}

        <button type="button" aria-label="Ajustes del lector" aria-expanded={panel} onClick={() => setPanel((prev) => !prev)} className="grid size-10 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-white/15">
          <Icon name="settings" className="size-5" />
        </button>

        <button type="button" aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={toggleFullscreen} className="hidden size-10 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-white/15 sm:grid">
          <Icon name={fullscreen ? 'fullscreen-exit' : 'fullscreen'} className="size-5" />
        </button>
      </div>

      {/* Ajustes */}
      {panel && ui && (
        <div data-chrome className="glass absolute right-3 top-16 z-20 flex w-64 flex-col gap-4 p-4 text-sm sm:right-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">Sentido de lectura</legend>
            {[{ value: 'ltr', label: DIRECTIONS.ltr }, { value: 'rtl', label: DIRECTIONS.rtl }].map((option) => (
              <label key={option.value} className="flex cursor-pointer items-center gap-2">
                <input type="radio" name="direction" checked={prefs.direction === option.value} onChange={() => update({ direction: option.value })} className="accent-accent" />
                {option.label}
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">Ajuste de la página</legend>
            {[{ value: 'height', label: 'Página entera' }, { value: 'width', label: 'A lo ancho (con scroll)' }].map((option) => (
              <label key={option.value} className="flex cursor-pointer items-center gap-2">
                <input type="radio" name="fit" checked={prefs.fit === option.value} onChange={() => update({ fit: option.value })} className="accent-accent" />
                {option.label}
              </label>
            ))}
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">
              Lectura automática
              <span className="tnum text-white">{prefs.auto} s</span>
            </span>
            <input
              type="range" aria-label="Segundos por página" min={AUTO_MIN} max={AUTO_MAX} step={1}
              value={prefs.auto} onChange={(event) => update({ auto: Number(event.target.value) })}
              className="h-1 cursor-pointer accent-accent"
            />
            <span className="text-xs text-white/60">Tiempo que tarda en pasar de página al pulsar play.</span>
          </label>

          <p className="font-mono text-[10px] uppercase leading-relaxed tracking-wider text-white/50">
            Flechas o clic en los lados para pasar · P play/pausa · F pantalla completa · M ocultar barras
          </p>
        </div>
      )}

      {/* Barra inferior */}
      <div
        data-chrome
        className={clsx('absolute inset-x-0 bottom-0 z-10 flex items-center gap-3 bg-linear-to-t from-black/85 to-transparent px-4 pb-4 pt-10 transition-opacity duration-300 sm:px-6', ui ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <button
          type="button" aria-label={playing ? 'Pausar la lectura automática' : 'Lectura automática'} aria-pressed={playing}
          title={`${playing ? 'Pausar' : 'Lectura automática'} (P) · ${prefs.auto} s por página`}
          onClick={() => setPlaying((prev) => !prev)}
          className={clsx('grid size-10 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-white/15', playing && 'text-accent-text')}
        >
          <Icon name={playing ? 'pause' : 'play'} className="size-5" />
        </button>

        <span className="w-16 shrink-0 font-mono text-xs tnum">{index + 1} / {total}</span>

        <input
          type="range"
          aria-label="Página"
          min={1}
          max={Math.max(total, 1)}
          value={index + 1}
          dir={rtl ? 'rtl' : 'ltr'}
          onChange={(event) => { setEnded(false); setIndex(Number(event.target.value) - 1); }}
          className="h-1 flex-1 cursor-pointer accent-accent"
        />

        <span className="hidden w-16 shrink-0 text-right font-mono text-[11px] uppercase tracking-wider text-white/60 sm:block">{rtl ? 'D → I' : 'I → D'}</span>
      </div>

      {/* Fin del capitulo */}
      {ended && (
        <div data-chrome className="absolute inset-0 z-30 grid place-items-center bg-black/85 px-5 backdrop-blur-sm">
          <div className="flex w-full max-w-sm flex-col items-center gap-5 text-center">
            <span className="cut grid size-14 place-items-center bg-accent text-accent-fg"><Icon name="check" className="size-7" /></span>
            <div className="flex flex-col gap-1">
              <h2 className="font-display-tight text-3xl font-bold">Fin del capítulo {Number(chapter.number)}</h2>
              <p className="text-sm text-white/70">{title}</p>
            </div>

            <div className="flex w-full flex-col gap-3">
              {chapter.next !== null ? (
                <button type="button" onClick={() => toChapter(chapter.next)} className="cut-sm cursor-pointer bg-accent px-5 py-3 font-display text-sm font-bold uppercase tracking-[0.08em] text-accent-fg transition-[filter] hover:brightness-110">
                  Siguiente capítulo ({Number(chapter.next)})
                </button>
              ) : (
                <p className="border border-dashed border-white/25 px-4 py-3 text-sm text-white/70">Estás al día: no hay más capítulos por ahora.</p>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => setEnded(false)} className="flex-1 cursor-pointer border border-white/25 px-4 py-2.5 text-sm transition-colors hover:bg-white/10">Volver a leer</button>
                <Link to={`/manga/${malId}`} className="flex-1 border border-white/25 px-4 py-2.5 text-center text-sm transition-colors hover:bg-white/10">La obra</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
