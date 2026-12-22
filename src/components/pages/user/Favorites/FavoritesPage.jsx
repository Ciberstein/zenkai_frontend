import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import library_service from '../../../../services/library.services'
import manga_service from '../../../../services/manga.services'
import { favoritesThunk, removeFavorite } from '../../../../store/slices/favorites.slice'
import AnimeCard from '../../../shared/AnimeCard'
import MangaCard from '../../../shared/MangaCard'
import KindSelect, { useKind } from '../../../shared/KindSelect'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'
import { PosterGridSkeleton } from '../../../material'

const GRID = 'stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';
const REMOVE = 'cursor-pointer self-start px-0.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-red-400';

// Favoritos de manga, paginados en el servidor (los de anime van por redux).
const useMangaFavorites = (active, page) => {
  const [state, setState] = React.useState({ data: [], pagination: null, loading: true });
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (!active) return undefined;
    let current = true;
    setState((prev) => ({ ...prev, loading: true }));

    manga_service.favorites({ page }).then((res) => {
      if (current) setState({ data: res.data?.data ?? [], pagination: res.data?.pagination ?? null, loading: false });
    });

    return () => { current = false; };
  }, [active, page, tick]);

  return { ...state, reload: () => setTick((n) => n + 1) };
};

export const FavoritesPage = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [kind, setKind] = useKind();
  const [page, setPage] = React.useState(1);
  const top = React.useRef(null);

  const favorites = useSelector(state => state.favorites);
  const manga = useMangaFavorites(kind === 'manga', page);

  React.useEffect(() => {
    if (kind === 'anime') dispatch(favoritesThunk({ page }));
  }, [kind, page]);

  const changeKind = (value) => { setKind(value); setPage(1); };

  const onRemove = async (anime) => {
    await library_service.unfavorite(anime.malId);
    dispatch(removeFavorite(anime.malId));

    // La pagina se recompone con lo que sigue; si era el ultimo de una pagina que no es la primera, se retrocede.
    if (favorites.data.length === 1 && page > 1) setPage(page - 1);
    else dispatch(favoritesThunk({ page }));
  };

  const onRemoveManga = async (entry) => {
    await manga_service.unfavorite(entry.manga.malId);
    if (manga.data.length === 1 && page > 1) setPage(page - 1);
    else manga.reload();
  };

  const pages = (kind === 'manga' ? manga.pagination : favorites.pagination)?.pages ?? 1;

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca" title={t('Favorites')}>
        <KindSelect value={kind} onChange={changeKind} />
      </PageHeader>

      {kind === 'manga' ? (
        manga.loading && !manga.data.length ? <PosterGridSkeleton count={6} /> : manga.data.length ? (
          <div className={GRID}>
            {manga.data.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-2">
                <MangaCard manga={entry.manga} />
                <button type="button" onClick={() => onRemoveManga(entry)} className={REMOVE}>Quitar de favoritos</button>
              </div>
            ))}
          </div>
        ) : <NoData message="Aún no marcaste ningún favorito" />
      ) : favorites.data.length ? (
        <div className={GRID}>
          {favorites.data.map((favorite) => (
            <div key={favorite.id} className="flex flex-col gap-2">
              <AnimeCard anime={favorite.anime} actions={false} />
              <button type="button" onClick={() => onRemove(favorite.anime)} className={REMOVE}>Quitar de favoritos</button>
            </div>
          ))}
        </div>
      ) : (
        <NoData message="Aún no marcaste ningún favorito" />
      )}

      <Pager page={page} pages={pages} onChange={setPage} anchor={top} />
    </div>
  )
}
