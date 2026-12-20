import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import library_service from '../../../../services/library.services'
import { watchlistThunk, removeFromWatchlist } from '../../../../store/slices/watchlist.slice'
import { Tabs, PosterGridSkeleton } from '../../../material'
import AnimeCard from '../../../shared/AnimeCard'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'

const STATUS = ['watching', 'planned', 'completed', 'on_hold', 'dropped'];

export const WatchlistPage = () => {

  const [status, setStatus] = React.useState('watching');
  const [page, setPage] = React.useState(1);
  const top = React.useRef(null);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const watchlist = useSelector(state => state.watchlist);
  const loader = useSelector(state => state.loader);

  React.useEffect(() => {
    dispatch(watchlistThunk({ status, page }));
  }, [status, page]);

  // Otro estado empieza en la primera pagina (en el mismo render, para no pedir dos veces).
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const onRemove = async (anime) => {
    await library_service.untrack(anime.malId);
    dispatch(removeFromWatchlist(anime.malId));

    // La pagina se recompone con lo que sigue; si era el ultimo de una pagina que no es la primera, se retrocede.
    if (watchlist.data.length === 1 && page > 1) setPage(page - 1);
    else dispatch(watchlistThunk({ status, page }));
  };

  const items = STATUS.map((value) => ({ value, label: t(value) }));

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca" title={t('Watchlist')}>
        <Tabs items={items} value={status} onChange={changeStatus} />
      </PageHeader>

      {!loader ? <PosterGridSkeleton count={6} /> : watchlist.data.length ? (
        <div className="stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {watchlist.data.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-2">
              <AnimeCard anime={entry.anime} actions={false} />
              <button
                type="button"
                onClick={() => onRemove(entry.anime)}
                className="cursor-pointer self-start px-0.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-red-400"
              >
                Quitar de mi lista
              </button>
            </div>
          ))}
        </div>
      ) : (
        <NoData message="Todavía no hay títulos en esta lista" />
      )}

      <Pager page={page} pages={watchlist.pagination?.pages ?? 1} onChange={setPage} anchor={top} />
    </div>
  )
}
