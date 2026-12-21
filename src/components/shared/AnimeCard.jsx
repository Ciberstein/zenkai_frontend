import React from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { Context } from '../../context'
import { toggleFavoriteThunk, toggleWatchlistThunk } from '../../store/slices/library.slice'
import Icon from './Icon'
import LazyImage from './LazyImage'
import { episodes, image, malId, score, title, typeLabel, year } from '../../utils/anime.util'
import percent from '../../utils/progress.util'
import clsx from 'clsx'

// ─── AnimeCard ────────────────────────────────────────────────────────────────

// Sirve igual para una fila local que para un resultado remoto: utils/anime.util
// normaliza titulo, imagen e id antes de pintar.
//
// Reposo: portada limpia con dos esquinas cortadas, puntuacion y estado.
// Hover/foco: se enmarca en amarillo, se vela por abajo y asoma la accion
// principal, sin mover nada de sitio (el layout no salta). La portada esta
// recortada, asi que el marco va por dentro (un anillo exterior se cortaria).
//
// Con sesion, dos botones en la portada (a la lista y a favoritos) permiten
// guardar sin abrir la ficha. Van como hermanos del enlace, no dentro: un boton
// dentro de un <a> no es HTML valido y el teclado/lector de pantalla se pierde.
const QuickAction = ({ icon, active, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    aria-label={label}
    title={label}
    className={clsx(
      'cut-xs grid size-8 cursor-pointer place-items-center backdrop-blur-md transition-[background-color,color,transform,opacity] duration-200 active:scale-90',
      active ? 'bg-accent text-accent-fg' : 'bg-black/70 text-white hover:bg-accent hover:text-accent-fg',
    )}
  >
    <Icon name={icon} className={clsx('size-4', active && icon === 'heart' && 'fill-current')} />
  </button>
)

const AnimeCard = ({ anime, progress = null, rank = null, lang = 'es', actions = true, className = '' }) => {

  const { t } = useTranslation();
  const dispatch = useDispatch();
  const session = React.useContext(Context.Auth);

  const malIdValue = malId(anime);
  const tracked = useSelector(state => state.library.watchlist.includes(malIdValue));
  const favorited = useSelector(state => state.library.favorites.includes(malIdValue));
  const quick = actions && Boolean(session?.auth) && malIdValue != null;

  const id = malId(anime);
  const rating = score(anime);
  const count = episodes(anime);
  const played = progress ? percent(progress.progress, progress.duration) : 0;
  const airing = anime?.status === 'Currently Airing';
  const name = title(anime, lang);
  const kind = typeLabel(anime);

  return (
    <div className={clsx('group/card relative', className)}>
    <Link
      to={`/anime/${id}`}
      state={anime?.adult ? { adult: true } : undefined}
      aria-label={name}
      className="flex flex-col gap-3 outline-offset-4"
    >
      <div className="cut relative aspect-2/3 overflow-hidden bg-surface-2">
        <LazyImage
          src={image(anime)}
          className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.07]"
        />

        {/* Velo de reposo: sostiene las etiquetas sobre cualquier portada. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-black/60 to-transparent" />

        {rank !== null && (
          <span className="absolute left-3 top-2 font-mono text-[11px] font-bold text-white tnum">
            {String(rank).padStart(2, '0')}
          </span>
        )}

        {kind && (
          <span className={clsx(
            'cut-xs absolute left-2 bg-accent px-2 py-1 font-mono text-[11px] font-bold tracking-wider text-accent-fg',
            rank !== null ? 'top-8' : 'top-2',
          )}>
            {kind}
          </span>
        )}

        {rating && (
          <span className="cut-xs absolute right-2 top-2 inline-flex items-center gap-1 bg-black/70 px-2 py-1 font-mono text-[11px] font-bold text-data backdrop-blur-md tnum">
            <Icon name="star" className="size-3" />
            {rating}
          </span>
        )}

        {(airing || anime?.available) && (
          <div className="absolute bottom-2 left-2 flex gap-1 transition-opacity duration-300 group-hover/card:opacity-0">
            {airing && (
              <span className="inline-flex items-center gap-1.5 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                En emisión
              </span>
            )}
            {anime?.available && (
              <span className="bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-accent-fg">HD</span>
            )}
          </div>
        )}

        {/* Capa de hover: velo, marco amarillo y accion. */}
        <div
          aria-hidden="true"
          className={clsx(
            'absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/90 via-black/35 to-transparent p-3',
            'cut-ring opacity-0 transition-opacity duration-300 [--ring-color:var(--accent)] [--t:2px]',
            'group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100',
          )}
        >
          <div className="flex items-center justify-between">
            <span className="grid size-10 translate-y-2 place-items-center bg-accent text-accent-fg transition-transform duration-500 ease-out-expo group-hover/card:translate-y-0 group-has-focus-visible/card:translate-y-0">
              <Icon name="play" className="ml-0.5 size-4.5" />
            </span>

            {count && (
              <span className="translate-y-2 font-mono text-[11px] uppercase tracking-wider text-white/85 transition-transform duration-500 ease-out-expo group-hover/card:translate-y-0 tnum">
                {count} {t('eps')}
              </span>
            )}
          </div>
        </div>

        {played > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
            <div className="h-full bg-accent" style={{ width: `${played}%` }} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="line-clamp-2 font-sans text-[14px] font-semibold normal-case leading-snug tracking-normal transition-colors group-hover/card:text-accent-text">
          {name}
        </h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {[year(anime)].filter(Boolean).join(' · ') || t('Loading')}
        </p>
      </div>
    </Link>

    {quick && (
      // Visibles al pasar el raton o enfocar; sin raton (movil) siempre, y si ya estan activos tambien.
      <div className="absolute right-2 top-10 z-10 flex flex-col gap-1.5">
        <div className={clsx(!tracked && 'transition-opacity duration-200 [@media(hover:hover)]:opacity-0 group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100')}>
          <QuickAction
            icon={tracked ? 'check' : 'plus'}
            active={tracked}
            label={tracked ? 'Quitar de mi lista' : t('Add to list')}
            onClick={() => dispatch(toggleWatchlistThunk(malIdValue))}
          />
        </div>
        <div className={clsx(!favorited && 'transition-opacity duration-200 [@media(hover:hover)]:opacity-0 group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100')}>
          <QuickAction
            icon="heart"
            active={favorited}
            label={favorited ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            onClick={() => dispatch(toggleFavoriteThunk(malIdValue))}
          />
        </div>
      </div>
    )}
    </div>
  )
}

export default AnimeCard
