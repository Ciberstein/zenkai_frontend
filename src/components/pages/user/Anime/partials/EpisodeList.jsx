import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { Context } from '../../../../../context'
import Icon from '../../../../shared/Icon'
import LazyImage from '../../../../shared/LazyImage'
import Pager from '../../../../shared/Pager'
import { image } from '../../../../../utils/anime.util'
import percent from '../../../../../utils/progress.util'

// ─── Constantes ───────────────────────────────────────────────────────────────

const formatDate = (iso) => {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return null;

  // La fecha viene a medianoche UTC: sin fijar la zona, en America saldria un dia antes.
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

// ─── EpisodeCard ──────────────────────────────────────────────────────────────

// Miniatura 16:9 con el progreso pegado abajo; el numero, el titulo y los datos van
// dentro del recuadro, sobre un degradado al pie. La miniatura del episodio se usa cuando existe;
// si no, la portada de la serie desenfocada con el numero grande, de modo que la lista
// se ve cuidada aunque aun no haya imagenes por episodio.
const EpisodeCard = ({ malId, episode, fallback }) => {

  const { t } = useTranslation();
  const { auth } = React.useContext(Context.Auth);

  const history = episode.history;
  const played = percent(history?.progress, history?.duration);
  const done = Boolean(history?.completed);
  const inProgress = played > 0 && !done;
  const remaining = inProgress ? Math.max(1, Math.ceil((history.duration - history.progress) / 60)) : null;

  const length = episode.duration >= 60 ? Math.round(episode.duration / 60) : null;
  const date = formatDate(episode.aired);
  const name = episode.title ?? `${t('Episode')} ${episode.number}`;

  return (
    <li>
      {/* Movil: fila compacta (miniatura a la izquierda y el texto al lado), como la lista de
          Crunchyroll. Desde sm: la tarjeta 16:9 con el texto encima de la imagen. */}
      <Link
        to={`/watch/${malId}/${episode.number}`}
        className="group/ep flex gap-3 outline-none focus-visible:ring-2 focus-visible:ring-accent sm:relative sm:block sm:aspect-video sm:overflow-hidden sm:bg-surface-2"
      >
        <div className="relative aspect-video w-[44%] shrink-0 overflow-hidden bg-surface-2 sm:absolute sm:inset-0 sm:aspect-auto sm:w-auto">
          {episode.thumbnail ? (
            <LazyImage
              src={episode.thumbnail}
              className={clsx(
                'size-full object-cover transition-[transform,filter] duration-500 ease-out-expo group-hover/ep:scale-105',
                done && 'brightness-75',
              )}
            />
          ) : (
            <>
              {fallback && (
                <img
                  src={fallback}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  // Cada tarjeta enseña una zona distinta de la portada, para que no sean todas iguales.
                  style={{ objectPosition: `${(episode.number * 37) % 100}% 50%` }}
                  className={clsx(
                    'size-full scale-125 object-cover opacity-45 blur-lg saturate-150 transition-transform duration-500 ease-out-expo group-hover/ep:scale-[1.35]',
                    done && 'brightness-75',
                  )}
                />
              )}

              <span className="absolute inset-0 grid place-items-center font-display text-3xl font-bold text-white/90 [text-shadow:0_2px_12px_rgb(0_0_0/0.6)] tnum sm:text-6xl">
                {episode.number}
              </span>
            </>
          )}

          <span aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-t from-black/90 via-black/20 to-black/20 sm:block" />

          {/* Al pasar el cursor asoma la accion, sin mover nada de sitio */}
          <span className="absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity duration-300 group-hover/ep:opacity-100 group-focus-visible/ep:opacity-100">
            <span className="cut grid size-10 place-items-center bg-accent text-accent-fg sm:size-14" title={auth ? undefined : 'Inicia sesión para ver'}>
              <Icon name={auth ? 'play' : 'lock'} className={auth ? 'ml-0.5 size-6' : 'size-6'} />
            </span>
          </span>

          {(episode.filler || episode.recap) && (
            <span className="absolute left-2 top-2 bg-black/75 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-data">
              {episode.filler ? t('Filler', 'Relleno') : t('Recap', 'Resumen')}
            </span>
          )}

          {done && (
            <span className="absolute right-2 top-2 grid size-7 place-items-center bg-black/75 text-accent-text" aria-label="Visto">
              <Icon name="check" className="size-4" />
            </span>
          )}

          {inProgress && (
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
              <span className="block h-full bg-accent shadow-[0_0_8px_var(--accent)]" style={{ width: `${played}%` }} />
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1 py-0.5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:px-3 sm:pb-3 sm:pt-8">
          <p className={clsx('line-clamp-2 text-sm font-semibold transition-colors group-hover/ep:animate-glitch group-hover/ep:text-accent-text sm:line-clamp-1 sm:text-[15px] sm:[text-shadow:0_1px_6px_rgb(0_0_0/0.7)]', done ? 'text-muted sm:text-white/60' : 'text-fg sm:text-white')}>
            <span className="tnum">{episode.number}.</span> {name}
          </p>

          {(length || date || remaining) && (
            <p className="flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:text-white/70">
              {length && <span className="tnum">{length} min</span>}
              {date && <span>{date}</span>}
              {remaining && <span className="tnum text-accent-text">Quedan {remaining} min</span>}
            </p>
          )}
        </div>
      </Link>
    </li>
  )
}

// ─── EpisodeList ──────────────────────────────────────────────────────────────

// Una pagina de episodios que viene del servidor (ver useEpisodePages), con su paginacion.
const EpisodeList = ({ anime = null, episodes = [], pagination = null, page = 1, loading = false, sort = 'asc', onPage, onSort, malId, fillers = 0, hideFiller = false, onFiller }) => {

  const { t } = useTranslation();
  const top = React.useRef(null);

  const total = pagination?.total ?? 0;

  // Si todo es relleno y esta oculto, la seccion sigue para poder volver a mostrarlo.
  if (!loading && !episodes.length && !fillers) return null;

  const fallback = anime ? (anime.banner ?? image(anime)) : null;

  // Cambiar de pagina lleva al inicio de la lista, no al de toda la ficha.
  const goTo = (next) => {
    onPage(next);
    top.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <section ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-3 text-[24px] md:text-[32px]">
          {t('Episodes')}
          {total > 0 && <span className="text-sm font-medium text-muted tnum">{total}</span>}
        </h2>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {fillers > 0 && (
          <button
            type="button"
            role="switch"
            aria-checked={hideFiller}
            onClick={onFiller}
            className={clsx('inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-wider transition-colors hover:text-fg', hideFiller ? 'text-accent-text' : 'text-muted')}
          >
            <span aria-hidden="true" className={clsx('flex h-4 w-7 border border-current p-0.5', hideFiller && 'justify-end')}><span className="h-full w-2.5 bg-current" /></span>
            Ocultar relleno ({fillers})
          </button>
        )}

        {total > 1 && (
          <button
            type="button"
            onClick={onSort}
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-fg"
          >
            <Icon name="chevron-right" className={clsx('size-4 transition-transform', sort === 'desc' ? '-rotate-90' : 'rotate-90')} />
            {sort === 'asc' ? 'Del primero' : 'Más recientes'}
          </button>
        )}
        </div>
      </div>

      <ol className={clsx('grid grid-cols-1 gap-x-5 gap-y-3 transition-opacity sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4', loading && 'opacity-50')}>
        {episodes.map((episode) => (
          <EpisodeCard key={episode.id} malId={malId} episode={episode} fallback={fallback} />
        ))}
      </ol>

      <Pager page={page} pages={pagination?.pages ?? 1} onChange={goTo} />
    </section>
  )
}

export default EpisodeList
