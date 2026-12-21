import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'
import LazyImage from '../../../../shared/LazyImage'
import { Button } from '../../../../material'
import { image } from '../../../../../utils/anime.util'
import percent from '../../../../../utils/progress.util'

// ─── Constantes ───────────────────────────────────────────────────────────────

const FIRST = 24;
const STEP = 24;

const formatDate = (iso) => {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return null;

  // La fecha viene a medianoche UTC: sin fijar la zona, en America saldria un dia antes.
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

// ─── Fila ─────────────────────────────────────────────────────────────────────

// Un episodio de la lista: miniatura a la izquierda, titulo y datos al lado. El que se esta viendo
// va resaltado. En una sala solo el anfitrion cambia de episodio: para los demas la fila no es pulsable.
const Row = ({ episode, current, fallback, onPick, locked }) => {

  const { t } = useTranslation();

  const played = percent(episode.history?.progress, episode.history?.duration);
  const done = Boolean(episode.history?.completed);
  const length = episode.duration >= 60 ? Math.round(episode.duration / 60) : null;
  const date = formatDate(episode.aired);
  const name = episode.title ?? `${t('Episode')} ${episode.number}`;

  return (
    <li>
      <button
        type="button"
        data-current={current || undefined}
        disabled={locked}
        onClick={() => onPick(episode)}
        aria-current={current ? 'true' : undefined}
        className={clsx(
          'flex w-full cursor-pointer gap-3 p-2 text-left transition-colors disabled:cursor-default',
          current ? 'bg-accent/12 outline outline-1 outline-accent/50' : 'hover:bg-surface-2',
        )}
      >
        <span className="relative aspect-video w-[40%] shrink-0 overflow-hidden bg-surface-2">
          {episode.thumbnail ? (
            <LazyImage src={episode.thumbnail} className={clsx('size-full object-cover', done && 'brightness-75')} />
          ) : (
            <>
              {fallback && (
                <img
                  src={fallback}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: `${(episode.number * 37) % 100}% 50%` }}
                  className="size-full scale-125 object-cover opacity-45 blur-lg saturate-150"
                />
              )}
              <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold text-white/90 tnum">{episode.number}</span>
            </>
          )}

          {current && (
            <span className="absolute inset-0 grid place-items-center bg-black/45">
              <span className="cut grid size-8 place-items-center bg-accent text-accent-fg"><Icon name="play" className="ml-0.5 size-4" /></span>
            </span>
          )}

          {done && !current && (
            <span className="absolute right-1 top-1 grid size-5 place-items-center bg-black/75 text-accent-text" aria-label="Visto">
              <Icon name="check" className="size-3" />
            </span>
          )}

          {played > 0 && !done && (
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.75 bg-white/25">
              <span className="block h-full bg-accent" style={{ width: `${played}%` }} />
            </span>
          )}
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
          <span className={clsx('line-clamp-2 text-sm font-semibold', current ? 'text-accent-text' : done ? 'text-muted' : 'text-fg')}>
            <span className="tnum">{episode.number}.</span> {name}
          </span>

          {(length || date) && (
            <span className="flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              {length && <span className="tnum">{length} min</span>}
              {date && <span>{date}</span>}
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

// ─── EpisodeInfo ──────────────────────────────────────────────────────────────

// Lo que va bajo el video en el telefono en vertical, como en Crunchyroll: de que serie y episodio
// se trata, anterior/siguiente y la lista de episodios para cambiar sin salir. El marco solo lo
// muestra en vertical y fuera de pantalla completa (index.css); en horizontal manda el video.
const EpisodeInfo = ({ malId, anime = null, episode, episodes = [], previous = null, next = null, onPick, locked = false }) => {

  const { t } = useTranslation();

  const index = episodes.findIndex((item) => item.number === episode.number);
  const [limit, setLimit] = React.useState(() => Math.max(FIRST, index + 13));
  const list = React.useRef(null);

  // Al abrir (o cambiar de episodio) el actual queda a la vista, bajo el video.
  React.useEffect(() => {
    const row = list.current?.querySelector('[data-current]');
    // Los primeros ya se ven bajo el video: solo se baja a uno mas lejano, y se deja la informacion en su sitio.
    if (!row || index < 3) return;

    const id = setTimeout(() => row.scrollIntoView({ block: 'center' }), 50);
    return () => clearTimeout(id);
  }, [episode.number, episodes.length]);

  const name = anime?.mal_id === Number(malId) ? (anime?.titleEnglish ?? anime?.title) : null;
  const fallback = anime?.mal_id === Number(malId) ? (anime.banner ?? image(anime)) : null;
  const length = episode.duration >= 60 ? Math.round(episode.duration / 60) : null;
  const date = formatDate(episode.aired);

  return (
    <div data-player-info className="bg-bg pb-[max(2rem,env(safe-area-inset-bottom))] text-fg">
      <div className="flex flex-col gap-4 px-4 pt-4">
        <div className="flex flex-col gap-1.5">
          {name && (
            <Link to={`/anime/${malId}`} className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-text">
              {name}
            </Link>
          )}

          <h1 className="font-display-tight text-2xl font-bold leading-tight">
            <span className="tnum">{t('Episode')} {episode.number}</span>
            {episode.title ? ` · ${episode.title}` : ''}
          </h1>

          {(length || date) && (
            <p className="flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              {length && <span className="tnum">{length} min</span>}
              {date && <span>{date}</span>}
            </p>
          )}
        </div>

        {(previous || next) && (
          <div className="grid grid-cols-2 gap-3">
            <Button color="glass" size="md" disabled={!previous || locked} onClick={() => previous && onPick(previous)}>
              <Icon name="next" className="size-4 rotate-180" />
              Anterior
            </Button>
            <Button color="glass" size="md" disabled={!next || locked} onClick={() => next && onPick(next)}>
              Siguiente
              <Icon name="next" className="size-4" />
            </Button>
          </div>
        )}
      </div>

      {episodes.length > 0 && (
        <section className="mt-6 flex flex-col gap-3 px-2">
          <h2 className="flex items-baseline gap-3 px-2 text-xl">
            {t('Episodes')}
            <span className="text-sm font-medium text-muted tnum">{episodes.length}</span>
          </h2>

          <ol ref={list} className="flex flex-col gap-1">
            {episodes.slice(0, limit).map((item) => (
              <Row
                key={item.id}
                episode={item}
                current={item.number === episode.number}
                fallback={fallback}
                onPick={onPick}
                locked={locked}
              />
            ))}
          </ol>

          {episodes.length > limit && (
            <div className="flex justify-center pt-2">
              <Button color="glass" size="sm" onClick={() => setLimit((current) => current + STEP)}>
                Mostrar {Math.min(STEP, episodes.length - limit)} más
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default EpisodeInfo
