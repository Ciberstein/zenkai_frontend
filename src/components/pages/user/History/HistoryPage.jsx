import React from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { historyThunk } from '../../../../store/slices/history.slice'
import manga_service from '../../../../services/manga.services'
import KindSelect, { useKind } from '../../../shared/KindSelect'
import { API_ROUTES } from '../../../../api/routes'
import api from '../../../../api/axios'
import { Button } from '../../../material'
import LazyImage from '../../../shared/LazyImage'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'
import formatTime from '../../../../utils/formatTime'
import formatDate from '../../../../utils/formatDate'
import percent from '../../../../utils/progress.util'
import { image, title, readPath } from '../../../../utils/manga.util'

// Historial de manga, paginado en el servidor (el de anime va por redux).
const useMangaHistory = (active, page) => {
  const [state, setState] = React.useState({ data: [], pagination: null });
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (!active) return undefined;
    let current = true;

    manga_service.history({ page }).then((res) => {
      if (current) setState({ data: res.data?.data ?? [], pagination: res.data?.pagination ?? null });
    });

    return () => { current = false; };
  }, [active, page, tick]);

  return { ...state, reload: () => setTick((n) => n + 1) };
};

export const HistoryPage = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [kind, setKind] = useKind();
  const history = useSelector(state => state.history);

  const [page, setPage] = React.useState(1);
  const top = React.useRef(null);
  const manga = useMangaHistory(kind === 'manga', page);

  React.useEffect(() => {
    if (kind === 'anime') dispatch(historyThunk({ page }));
  }, [kind, page]);

  const changeKind = (value) => { setKind(value); setPage(1); };

  const clear = async () => {
    if (kind === 'manga') {
      await manga_service.clearHistory();
      if (page > 1) setPage(1); else manga.reload();
      return;
    }

    await api.delete(`${API_ROUTES.USER}/history`);
    if (page > 1) setPage(1);
    else dispatch(historyThunk({ page: 1 }));
  };

  const removeManga = async (entry) => {
    await manga_service.removeHistory(entry.id);
    if (manga.data.length === 1 && page > 1) setPage(page - 1);
    else manga.reload();
  };

  const rows = kind === 'manga' ? manga.data : history.data;
  const pages = (kind === 'manga' ? manga.pagination : history.pagination)?.pages ?? 1;

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca" title={t('History')}>
        <KindSelect value={kind} onChange={changeKind} />
        {rows.length > 0 && (
          <Button color="danger" size="sm" onClick={clear}>Borrar historial</Button>
        )}
      </PageHeader>

      {kind === 'manga' ? (
        manga.data.length ? (
          <ul className="stagger flex flex-col gap-3">
            {manga.data.map((entry) => {
              const done = entry.pages ? Math.round((entry.page / entry.pages) * 100) : 0;

              return (
                <li key={entry.id} className="flex items-center gap-2">
                  <Link
                    to={readPath(entry.manga.malId, entry.chapter.number, entry.chapter.language)}
                    className="flex min-w-0 flex-1 items-center gap-4 border border-line bg-surface/60 p-3 transition-[background-color,transform] duration-200 hover:bg-surface-2/70"
                  >
                    <LazyImage src={image(entry.manga)} className="h-20 w-14 shrink-0 bg-surface-2 object-cover" />

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[15px] font-semibold">{title(entry.manga)}</p>
                      <p className="text-xs text-muted tnum">
                        Capítulo {Number(entry.chapter.number)}{entry.completed ? ' · leído' : ` · pág. ${entry.page}${entry.pages ? `/${entry.pages}` : ''}`}
                      </p>

                      <div className="mt-2 h-0.75 w-full max-w-64 overflow-hidden bg-surface-2">
                        <div className="h-full bg-accent" style={{ width: `${entry.completed ? 100 : done}%` }} />
                      </div>
                    </div>

                    <span className="hidden shrink-0 text-xs text-muted sm:block">{formatDate(entry.updatedAt)}</span>
                  </Link>

                  <button type="button" aria-label="Quitar del historial" onClick={() => removeManga(entry)} className="grid size-10 shrink-0 cursor-pointer place-items-center text-muted transition-colors hover:text-red-400">
                    ✕
                  </button>
                </li>
              )
            })}
          </ul>
        ) : <NoData message="Todavía no has leído ningún capítulo" />
      ) : history.data.length ? (
        <ul className="stagger flex flex-col gap-3">
          {history.data.map((entry) => (
            <li key={entry.id}>
              <Link
                to={`/watch/${entry.anime?.malId}/${entry.episode?.number}`}
                className="flex items-center gap-4 border border-line bg-surface/60 p-3 transition-[background-color,transform] duration-200 hover:bg-surface-2/70"
              >
                <LazyImage
                  src={entry.episode?.thumbnail ?? entry.anime?.image}
                  className="h-16 w-28 shrink-0 bg-surface-2 object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[15px] font-semibold">{entry.anime?.title}</p>
                  <p className="text-xs text-muted tnum">
                    {t('Episode')} {entry.episode?.number} · {formatTime(entry.progress)} / {formatTime(entry.duration)}
                  </p>

                  <div className="mt-2 h-0.75 w-full max-w-64 overflow-hidden bg-surface-2">
                    <div
                      className="h-full bg-accent"
                      style={{ width: `${percent(entry.progress, entry.duration)}%` }}
                    />
                  </div>
                </div>

                <span className="hidden shrink-0 text-xs text-muted sm:block">
                  {formatDate(entry.updatedAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <NoData message="Todavía no viste ningún episodio" />
      )}

      <Pager page={page} pages={pages} onChange={setPage} anchor={top} />
    </div>
  )
}
