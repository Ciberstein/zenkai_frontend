import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import library_service from '../../../../services/library.services'
import { favoritesThunk, removeFavorite } from '../../../../store/slices/favorites.slice'
import AnimeCard from '../../../shared/AnimeCard'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'
import Pager from '../../../shared/Pager'

export const FavoritesPage = () => {

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const favorites = useSelector(state => state.favorites);

  const [page, setPage] = React.useState(1);
  const top = React.useRef(null);

  React.useEffect(() => {
    dispatch(favoritesThunk({ page }));
  }, [page]);

  const onRemove = async (anime) => {
    await library_service.unfavorite(anime.malId);
    dispatch(removeFavorite(anime.malId));

    // La pagina se recompone con lo que sigue; si era el ultimo de una pagina que no es la primera, se retrocede.
    if (favorites.data.length === 1 && page > 1) setPage(page - 1);
    else dispatch(favoritesThunk({ page }));
  };

  return (
    <div ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-8">
      <PageHeader eyebrow="Tu biblioteca" title={t('Favorites')} />

      {favorites.data.length ? (
        <div className="stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {favorites.data.map((favorite) => (
            <div key={favorite.id} className="flex flex-col gap-2">
              <AnimeCard anime={favorite.anime} actions={false} />
              <button
                type="button"
                onClick={() => onRemove(favorite.anime)}
                className="cursor-pointer self-start px-0.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-red-400"
              >
                Quitar de favoritos
              </button>
            </div>
          ))}
        </div>
      ) : (
        <NoData message="Aún no marcaste ningún favorito" />
      )}

      <Pager page={page} pages={favorites.pagination?.pages ?? 1} onChange={setPage} anchor={top} />
    </div>
  )
}
