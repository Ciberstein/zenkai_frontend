import React from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { Context } from '../../../../context'
import { animeThunk, recommendationsThunk, relatedThunk } from '../../../../store/slices/anime.slice'
import { commentsThunk } from '../../../../store/slices/comments.slice'
import { flipFavorite, flipWatchlist } from '../../../../store/slices/library.slice'
import library_service from '../../../../services/library.services'
import Rail from '../../../shared/Rail'
import AnimeHeader from './partials/AnimeHeader'
import EpisodeList from './partials/EpisodeList'
import useEpisodePages from './partials/useEpisodePages'
import Comments from './partials/Comments'
import Related from './partials/Related'
import { Navigate } from 'react-router-dom'

export const AnimePage = () => {

  const { malId } = useParams();
  const { auth } = React.useContext(Context.Auth);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const anime = useSelector(state => state.anime);
  const episodes = useEpisodePages(malId, auth);

  const [tracked, setTracked] = React.useState(false);
  const [favorited, setFavorited] = React.useState(false);
  const [recommendations, setRecommendations] = React.useState([]);
  const [related, setRelated] = React.useState([]);

  React.useEffect(() => {
    setRelated([]);
    setRecommendations([]);
    dispatch(animeThunk(malId));
    dispatch(commentsThunk(malId));
    dispatch(recommendationsThunk(malId)).then(setRecommendations);
    dispatch(relatedThunk(malId)).then(setRelated);
  }, [malId]);

  // Lo que ya tiene guardado: sin esto el boton siempre arranca en "Añadir a mi lista".
  React.useEffect(() => {
    setTracked(false);
    setFavorited(false);
    if (!auth) return;

    let current = true;

    library_service.state(malId).then((res) => {
      if (!current) return;
      setTracked(Boolean(res?.data?.tracked));
      setFavorited(Boolean(res?.data?.favorited));
    });

    return () => { current = false; };
  }, [malId, auth]);

  const onTrack = async () => {
    tracked
      ? await library_service.untrack(malId)
      : await library_service.track(malId, 'watching');
    setTracked((prev) => !prev);
    dispatch(flipWatchlist(Number(malId)));
  };

  const onFavorite = async () => {
    favorited
      ? await library_service.unfavorite(malId)
      : await library_service.favorite(malId);
    setFavorited((prev) => !prev);
    dispatch(flipFavorite(Number(malId)));
  };

  if (!anime) return null;
  // Titulo que el servidor niega (+18 sin rol) o que no existe: se vuelve al inicio sin mas.
  if (anime.blocked) return <Navigate to="/" replace />;

  return (
    <div className="flex flex-col gap-14">
      <AnimeHeader
        anime={anime}
        auth={auth}
        tracked={tracked}
        favorited={favorited}
        firstEpisode={episodes.first !== null ? { number: episodes.first } : null}
        onTrack={onTrack}
        onFavorite={onFavorite}
      />

      <Related items={related} />

      <EpisodeList
        malId={malId}
        anime={anime}
        episodes={episodes.data}
        pagination={episodes.pagination}
        page={episodes.page}
        loading={episodes.loading}
        sort={episodes.sort}
        onPage={episodes.setPage}
        onSort={episodes.toggleSort}
        fillers={episodes.fillers}
        hideFiller={episodes.hideFiller}
        onFiller={episodes.toggleFiller}
      />

      <Rail title={t('Recommendations')} items={recommendations} />

      <Comments malId={malId} auth={auth} />
    </div>
  )
}
