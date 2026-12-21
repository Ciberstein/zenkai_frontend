import React from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import Icon from './Icon'
import LazyImage from './LazyImage'
import { image, malId, title } from '../../utils/manga.util'

// ─── MangaCard ────────────────────────────────────────────────────────────────

// Misma tarjeta que las de anime (portada con esquinas cortadas, etiqueta de tipo, puntuacion y
// marco al pasar el cursor), con lo propio del manga: cuantos capitulos se pueden leer ya.
// `to` cambia el destino (p. ej. el lector, para "continuar leyendo"); `subtitle` el texto de abajo;
// `progress` (0-100) pinta la barra pegada a la portada.
const MangaCard = ({ manga, to = null, subtitle = null, progress = 0, className = '' }) => {

  const id = malId(manga);
  const name = title(manga);
  const readable = manga?.chaptersAvailable ?? null;
  const kind = manga?.type && manga.type.toLowerCase() !== 'unknown' ? manga.type : null;
  const score = manga?.score ? Number(manga.score).toFixed(1) : null;

  return (
    <Link
      to={to ?? `/manga/${id}`}
      aria-label={name}
      className={clsx('group/card flex flex-col gap-3 outline-offset-4', className)}
    >
      <div className="cut relative aspect-2/3 overflow-hidden bg-surface-2">
        <LazyImage
          src={image(manga)}
          className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.07]"
        />

        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-black/60 to-transparent" />

        {kind && (
          <span className="cut-xs absolute left-2 top-2 bg-accent px-2 py-1 font-mono text-[11px] font-bold tracking-wider text-accent-fg">
            {kind}
          </span>
        )}

        {score && (
          <span className="cut-xs absolute right-2 top-2 inline-flex items-center gap-1 bg-black/70 px-2 py-1 font-mono text-[11px] font-bold text-data backdrop-blur-md tnum">
            <Icon name="star" className="size-3" />
            {score}
          </span>
        )}

        {manga?.adult && (
          <span className="absolute bottom-2 right-2 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">+18</span>
        )}

        {readable > 0 && (
          <span className="absolute bottom-2 left-2 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md transition-opacity duration-300 group-hover/card:opacity-0 tnum">
            {readable} cap.
          </span>
        )}

        <div
          aria-hidden="true"
          className={clsx(
            'absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/90 via-black/35 to-transparent p-3',
            'cut-ring opacity-0 transition-opacity duration-300 [--ring-color:var(--accent)] [--t:2px]',
            'group-hover/card:opacity-100 group-focus-visible/card:opacity-100',
          )}
        >
          <span className="grid size-10 translate-y-2 place-items-center bg-accent text-accent-fg transition-transform duration-500 ease-out-expo group-hover/card:translate-y-0">
            <Icon name="book" className="size-4.5" />
          </span>
        </div>

        {progress > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
            <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="line-clamp-2 font-sans text-[14px] font-semibold normal-case leading-snug tracking-normal transition-colors group-hover/card:text-accent-text">
          {name}
        </h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {subtitle ?? ([manga?.year, readable === 0 ? 'Sin capítulos aún' : null].filter(Boolean).join(' · ') || '\u00A0')}
        </p>
      </div>
    </Link>
  )
}

export default MangaCard
