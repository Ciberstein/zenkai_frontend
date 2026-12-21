import React from 'react'
import { useSearchParams } from 'react-router-dom'
import manga_service from '../../../../services/manga.services'
import useDebounce from '../../../../../hooks/useDebounce'
import useAdultAccess from '../../../../../hooks/useAdultAccess'
import { Input, Select, PosterGridSkeleton } from '../../../material'
import MangaCard from '../../../shared/MangaCard'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'
import MangaNav from './partials/MangaNav'
import ResumeShelf from './partials/ResumeShelf'
import clsx from 'clsx'

// ─── Constantes ───────────────────────────────────────────────────────────────

const TYPES = ['Manga', 'Manhwa', 'Manhua', 'Novel', 'One-shot', 'Doujinshi'];
const STATUS = [
  { value: 'Publishing', label: 'En publicación' },
  { value: 'Finished', label: 'Finalizado' },
  { value: 'On Hiatus', label: 'En pausa' },
];
const ORDER = [
  { value: 'popularity', label: 'Popularidad' },
  { value: 'updated', label: 'Actualizados' },
  { value: 'score', label: 'Puntuación' },
  { value: 'members', label: 'Miembros' },
  { value: 'start_date', label: 'Fecha' },
  { value: 'title', label: 'Título' },
];

// ─── MangaCatalogPage ─────────────────────────────────────────────────────────

export const MangaCatalogPage = () => {

  const [params, setParams] = useSearchParams();
  const access = useAdultAccess();

  const [filters, setFilters] = React.useState(() => ({
    q: params.get('q') ?? '',
    genres: params.get('genres') ?? '',
    type: params.get('type') ?? '',
    status: params.get('status') ?? '',
    order_by: params.get('order_by') ?? 'popularity',
    // Por defecto solo lo que ya se puede leer: el catalogo trae decenas de miles de obras sin capitulos.
    available: params.get('available') ?? 'true',
    adult: params.get('adult') ?? '',
    page: Math.max(1, Number(params.get('page')) || 1),
  }));

  const [query, setQuery] = React.useState(filters.q);
  const debounced = useDebounce(query);
  const [genres, setGenres] = React.useState([]);
  const [result, setResult] = React.useState({ data: [], pagination: null, loading: true, error: null });
  const top = React.useRef(null);

  React.useEffect(() => {
    manga_service.genres().then((res) => { if (res.data) setGenres(res.data); });
  }, []);

  React.useEffect(() => {
    if (debounced.trim() === filters.q) return;
    setFilters((prev) => ({ ...prev, q: debounced.trim(), page: 1 }));
  }, [debounced]);

  // Los filtros viven en la URL: la vista se puede compartir y "atras" devuelve lo mismo.
  React.useEffect(() => {
    const clean = Object.fromEntries(Object.entries(filters).filter(([key, value]) => value && !(key === 'available' && value === 'true')));
    setParams(clean, { replace: true });

    let current = true;
    setResult((prev) => ({ ...prev, loading: true }));

    manga_service.search({ ...clean, available: filters.available === 'true' ? 'true' : undefined }).then((res) => {
      if (!current) return;
      setResult(res.data
        ? { data: res.data.data, pagination: res.data.pagination, loading: false, error: null }
        : { data: [], pagination: null, loading: false, error: res.error.message });
    });

    return () => { current = false; };
  }, [filters]);

  const set = (key) => (next) => setFilters((prev) => ({ ...prev, [key]: next, page: 1 }));

  const goTo = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    top.current?.scrollIntoView({ block: 'start' });
  };

  const total = result.pagination?.total ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={total > 0 ? `${total.toLocaleString('es')} obras` : null}
        title="Manga"
        description="Lee en línea, con tu progreso guardado en cada perfil."
      />

      <MangaNav />

      <ResumeShelf />

      <Input
        full
        size="lg"
        className="focus-within:border-line!"
        name="q"
        type="search"
        placeholder="Buscar manga por título o autor…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Select
          full
          label="Géneros"
          value={filters.genres}
          onChange={set('genres')}
          placeholder="Todos"
          data={[{ value: '', label: 'Todos' }, ...genres.map((genre) => ({ value: genre.malId, label: genre.name }))]}
        />
        <Select full label="Tipo" value={filters.type} onChange={set('type')} placeholder="Todos" data={[{ value: '', label: 'Todos' }, ...TYPES.map((type) => ({ value: type, label: type }))]} />
        <Select full label="Estado" value={filters.status} onChange={set('status')} placeholder="Todos" data={[{ value: '', label: 'Todos' }, ...STATUS]} />
        <Select full label="Orden" value={filters.order_by} onChange={set('order_by')} data={ORDER} />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Toggle on={filters.available === 'true'} onClick={() => set('available')(filters.available === 'true' ? 'false' : 'true')}>
          Solo con capítulos
        </Toggle>

        {access.allowed && (
          <Toggle on={filters.adult === 'only'} onClick={() => set('adult')(filters.adult === 'only' ? '' : 'only')}>
            Solo +18
          </Toggle>
        )}
      </div>

      <div ref={top} className="scroll-mt-[calc(var(--nav-h)+1rem)]">
        {result.loading && !result.data.length ? <PosterGridSkeleton /> : result.error ? (
          <NoData message={result.error} />
        ) : !result.data.length ? (
          <NoData message={filters.available === 'true' ? 'Prueba con otros filtros o muestra también las obras sin capítulos.' : 'Prueba con otros filtros'} />
        ) : (
          <div className={clsx('stagger grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6', result.loading && 'opacity-50')}>
            {result.data.map((item) => <MangaCard key={item.malId} manga={item} />)}
          </div>
        )}
      </div>

      <Pager page={filters.page} pages={result.pagination?.pages ?? 1} onChange={goTo} />
    </div>
  )
}

const Toggle = ({ on, onClick, children }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={onClick}
    className={clsx('inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-wider transition-colors hover:text-fg', on ? 'text-accent-text' : 'text-muted')}
  >
    <span aria-hidden="true" className={clsx('flex h-4 w-7 border border-current p-0.5', on && 'justify-end')}><span className="h-full w-2.5 bg-current" /></span>
    {children}
  </button>
)
