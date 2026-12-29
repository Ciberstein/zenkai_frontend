import React from 'react'
import { useDispatch } from 'react-redux'
import { changeResumeVisibility } from '../../../../../store/slices/resume.slice'
import { isTV } from '../../../../../utils/tv'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Icon from '../../../../shared/Icon'
import Rail from '../../../../shared/Rail'
import percent from '../../../../../utils/progress.util'
import formatTime from '../../../../../utils/formatTime'
import LazyImage from '../../../../shared/LazyImage'

// ─── ResumeRail ───────────────────────────────────────────────────────────────

// Enlaza directo al episodio a medias, no a la ficha: es lo que se espera de
// una fila de "continuar viendo". Formato apaisado porque aqui importa el
// fotograma, no el cartel. Va dentro de Rail para tener sus flechas: con el raton no
// hay otra forma de ver lo que no cabe en pantalla.
const ResumeRail = ({ items = [] }) => {

  const { t } = useTranslation();

  const dispatch = useDispatch();
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState(null);
  const undo = React.useRef(null);

  React.useEffect(() => {
    if (!notice) return;
    if (notice.focus) undo.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const change = async (entry, hidden, focus) => {
    setBusy(true);
    setNotice(null);
    try {
      await dispatch(changeResumeVisibility(entry.animeId, hidden));
      if (hidden) setNotice({ entry, focus });
    } catch {
      setNotice({ error: true, entry: hidden ? null : entry, focus });
    } finally {
      setBusy(false);
    }
  };

  const episodeLink = (entry) => {
    const left = Math.max((entry.duration ?? 0) - (entry.progress ?? 0), 0);

    return (
      <Link
        to={`/watch/${entry.anime?.malId}/${entry.episode?.number}`}
        className="group/resume block"
      >
        <div className="cut relative aspect-video overflow-hidden bg-surface-2">
          <LazyImage
            src={entry.episode?.thumbnail ?? entry.anime?.image}
            className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover/resume:scale-105"
          />

          <div aria-hidden="true" className="absolute inset-0 cut-ring bg-linear-to-t from-black/80 via-black/10 to-transparent [--ring-color:transparent] [--t:2px] transition-[opacity] duration-300 group-hover/resume:[--ring-color:var(--accent)]" />

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 scale-90 place-items-center bg-accent text-accent-fg opacity-0 transition-[opacity,transform] duration-300 group-hover/resume:scale-100 group-hover/resume:opacity-100"
          >
            <Icon name="play" className="ml-0.5 size-5" />
          </span>

          <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
            <span className="line-clamp-1 text-sm font-semibold drop-shadow">{entry.anime?.title}</span>
            <span className="shrink-0 text-[11px] font-medium text-white/80 tnum">
              {formatTime(left)} restantes
            </span>
          </span>

          <div className="absolute inset-x-0 bottom-0 h-0.75 bg-white/25">
            <div
              className="h-full bg-accent"
              style={{ width: `${percent(entry.progress, entry.duration)}%` }}
            />
          </div>
        </div>

        <p className="mt-2.5 px-0.5 text-xs text-muted">
          {t('Episode')} {entry.episode?.number}
          {entry.episode?.title && <span> · {entry.episode.title}</span>}
        </p>
      </Link>
    )
  };

  const card = (entry) => (
    <>
      {episodeLink(entry)}
      <button
        type="button"
        disabled={busy}
        title={t('Remove from Continue watching')}
        aria-label={`${t('Remove from Continue watching')} · ${entry.anime?.title}`}
        onClick={event => change(entry, true, event.detail === 0 || isTV)}
        className={isTV
          ? 'mt-2 flex w-full items-center justify-center gap-2 bg-surface-2 py-2 text-sm'
          : 'absolute top-2 right-2 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-black/75 text-white transition hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-accent [@media(hover:hover)]:opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100'}
      >
        <Icon name="x" className="size-5" />
        {isTV && t('Remove from Continue watching')}
      </button>
    </>
  );

  return (
    <>
      <Rail title={t('Continue watching')} items={items} render={card} itemClass="group/card relative w-72 sm:w-80" />
      {notice && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-4 rounded-lg bg-surface-2 px-5 py-3 shadow-xl">
          <span className="text-sm">{notice.error ? t('Could not update Continue watching') : t('Removed from Continue watching')}</span>
          {notice.entry && (
            <button ref={undo} type="button" className="cursor-pointer p-2 font-semibold text-accent-text"
              onClick={() => change(notice.entry, false, notice.focus)}>
              {t('Undo')}
            </button>
          )}
        </div>
      )}
    </>
  )
}

export default ResumeRail
