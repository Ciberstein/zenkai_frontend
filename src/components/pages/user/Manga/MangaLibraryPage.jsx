import React from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import manga_service from '../../../../services/manga.services'
import { Button, Tabs, PosterGridSkeleton } from '../../../material'
import LazyImage from '../../../shared/LazyImage'
import MangaCard from '../../../shared/MangaCard'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'
import formatDate from '../../../../utils/formatDate'
import { image, LIST_STATUS, title, readPath } from '../../../../utils/manga.util'
import MangaNav from './partials/MangaNav'

const GRID = 'stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';

// Carga una pagina de una lista paginada del servidor y permite recargarla tras quitar algo.
const usePaged = (fetcher, deps) => {

  const [page, setPage] = React.useState(1);
  const [state, setState] = React.useState({ data: [], pagination: null, loading: true });
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => { setPage(1); }, deps);

  React.useEffect(() => {
    let current = true;
    setState((prev) => ({ ...prev, loading: true }));

    fetcher(page).then((res) => {
      if (!current) return;
      setState({ data: res.data?.data ?? [], pagination: res.data?.pagination ?? null, loading: false });
    });

    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, tick, ...deps]);

  // Si se quita lo ultimo de una pagina que no es la primera, se retrocede.
  const reload = (removedLast) => (removedLast && page > 1 ? setPage(page - 1) : setTick((n) => n + 1));

  return { ...state, page, setPage, reload };
};

// ─── Mi lista ─────────────────────────────────────────────────────────────────

const ListTab = () => {

  const [status, setStatus] = React.useState('reading');
  const list = usePaged((page) => manga_service.list({ status, page }), [status]);
  const top = React.useRef(null);

  const remove = async (entry) => {
    await manga_service.untrack(entry.manga.malId);
    list.reload(list.data.length === 1);
  };

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca de manga" title="Mi lista">
        <Tabs items={LIST_STATUS} value={status} onChange={setStatus} />
      </PageHeader>

      {list.loading && !list.data.length ? <PosterGridSkeleton count={6} /> : list.data.length ? (
        <div className={GRID}>
          {list.data.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-2">
              <MangaCard manga={entry.manga} />
              <button type="button" onClick={() => remove(entry)} className="cursor-pointer self-start px-0.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-red-400">
                Quitar de mi lista
              </button>
            </div>
          ))}
        </div>
      ) : <NoData message="Todavía no hay obras en esta lista" />}

      <Pager page={list.page} pages={list.pagination?.pages ?? 1} onChange={list.setPage} anchor={top} />
    </div>
  )
}

// ─── Favoritos ────────────────────────────────────────────────────────────────

const FavoritesTab = () => {

  const list = usePaged((page) => manga_service.favorites({ page }), []);
  const top = React.useRef(null);

  const remove = async (entry) => {
    await manga_service.unfavorite(entry.manga.malId);
    list.reload(list.data.length === 1);
  };

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca de manga" title="Favoritos" />

      {list.loading && !list.data.length ? <PosterGridSkeleton count={6} /> : list.data.length ? (
        <div className={GRID}>
          {list.data.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-2">
              <MangaCard manga={entry.manga} />
              <button type="button" onClick={() => remove(entry)} className="cursor-pointer self-start px-0.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-red-400">
                Quitar de favoritos
              </button>
            </div>
          ))}
        </div>
      ) : <NoData message="Todavía no tienes favoritos" />}

      <Pager page={list.page} pages={list.pagination?.pages ?? 1} onChange={list.setPage} anchor={top} />
    </div>
  )
}

// ─── Historial ────────────────────────────────────────────────────────────────

const HistoryTab = () => {

  const list = usePaged((page) => manga_service.history({ page }), []);
  const top = React.useRef(null);

  const clear = async () => {
    await manga_service.clearHistory();
    list.reload(true);
  };

  const remove = async (entry) => {
    await manga_service.removeHistory(entry.id);
    list.reload(list.data.length === 1);
  };

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca de manga" title="Historial">
        {list.data.length > 0 && <Button color="danger" size="sm" onClick={clear}>Borrar historial</Button>}
      </PageHeader>

      {list.data.length ? (
        <ul className="stagger flex flex-col gap-3">
          {list.data.map((entry) => {
            const percent = entry.pages ? Math.round((entry.page / entry.pages) * 100) : 0;

            return (
              <li key={entry.id} className="flex items-center gap-2">
                <Link
                  to={readPath(entry.manga.malId, entry.chapter.number, entry.chapter.language)}
                  className="flex min-w-0 flex-1 items-center gap-4 border border-line bg-surface/60 p-3 transition-[background-color] duration-200 hover:bg-surface-2/70"
                >
                  <LazyImage src={image(entry.manga)} className="h-20 w-14 shrink-0 bg-surface-2 object-cover" />

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[15px] font-semibold">{title(entry.manga)}</p>
                    <p className="text-xs text-muted tnum">
                      Capítulo {Number(entry.chapter.number)}{entry.completed ? ' · leído' : ` · pág. ${entry.page}${entry.pages ? `/${entry.pages}` : ''}`}
                    </p>

                    <div className="mt-2 h-0.75 w-full max-w-64 overflow-hidden bg-surface-2">
                      <div className="h-full bg-accent" style={{ width: `${entry.completed ? 100 : percent}%` }} />
                    </div>
                  </div>

                  <span className="hidden shrink-0 text-xs text-muted sm:block">{formatDate(entry.updatedAt)}</span>
                </Link>

                <button type="button" aria-label="Quitar del historial" onClick={() => remove(entry)} className="grid size-10 shrink-0 cursor-pointer place-items-center text-muted transition-colors hover:text-red-400">
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      ) : <NoData message="Todavía no has leído ningún capítulo" />}

      <Pager page={list.page} pages={list.pagination?.pages ?? 1} onChange={list.setPage} anchor={top} />
    </div>
  )
}

// ─── MangaLibraryPage ─────────────────────────────────────────────────────────

const TABS = { list: ListTab, favorites: FavoritesTab, history: HistoryTab };

export const MangaLibraryPage = () => {

  const { tab } = useParams();
  const Tab = TABS[tab];

  if (!Tab) return <Navigate to="/manga/library/list" replace />;

  return (
    <div className="flex flex-col gap-8">
      <MangaNav />
      <Tab />
    </div>
  )
}
