import React from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { Button, Select } from '../../../../material'
import Icon from '../../../../shared/Icon'
import { image, LIST_STATUS, STATUS_LABEL, title, readPath } from '../../../../../utils/manga.util'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fullDate = (value) =>
  value ? new Date(value).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

const Fact = ({ label, value }) => {
  if (!value) return null;

  return (
    <div className="flex flex-col gap-1 border-t border-line py-3.5">
      <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  )
};

const SCORES = Array.from({ length: 10 }, (_, i) => ({ value: 10 - i, label: String(10 - i) }));

// ─── MangaHeader ──────────────────────────────────────────────────────────────

// `library` = { status, favorited, score } del perfil (o null sin sesion); `read` = a donde lleva el boton
// principal ({ number, resume, page }) o null si aun no hay capitulos que se puedan abrir.
const MangaHeader = ({ manga, auth, library, read, onStatus, onFavorite, onScore }) => {

  const [expanded, setExpanded] = React.useState(false);

  const text = manga.synopsis?.replace(/\[Written by [^\]]*\]/gi, '').replace(/\(Source:[^)]*\)/gi, '').trim() || null;
  const long = (text?.length ?? 0) > 360;
  const authors = manga.authors?.map((author) => author.name).join(', ');
  const published = manga.publishedFrom
    ? [fullDate(manga.publishedFrom), manga.publishedTo ? fullDate(manga.publishedTo) : 'en publicación'].join(' → ')
    : null;

  return (
    <header className="bleed pull-up relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img src={image(manga)} alt="" className="size-full scale-[1.4] object-cover opacity-60 blur-[70px] saturate-[1.6]" />
        <div className="scrim absolute inset-0" />
        <div className="scrim-x absolute inset-0 opacity-60" />

        <img src={image(manga)} alt="" className="absolute inset-x-0 top-0 h-[125vw] max-h-168 w-full object-cover object-top md:hidden" />
        <div className="absolute inset-x-0 top-0 h-[125vw] max-h-168 bg-linear-to-t from-bg via-bg/60 via-30% to-bg/0 md:hidden" />
      </div>

      <div className="gutter grid gap-8 pb-10 pt-[min(95vw,32rem)] md:grid-cols-[260px_1fr] md:pb-12 md:pt-[calc(var(--nav-h)+3.5rem)] md:gap-12 lg:grid-cols-[300px_1fr]">
        <img src={image(manga)} alt="" className="cut-lg hidden w-full animate-fade-up md:block" />

        <div className="flex min-w-0 animate-fade-up flex-col gap-5 md:gap-6" style={{ animationDelay: '80ms' }}>
          <div className="flex flex-col gap-3">
            <p className="eyebrow flex-wrap gap-y-1">
              {[manga.type, manga.year].filter(Boolean).join(' · ')}
              {manga.status === 'Publishing' && (
                <span className="inline-flex items-center gap-1.5 text-fg/80">
                  <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                  En publicación
                </span>
              )}
              {manga.adult && <span className="bg-accent px-1.5 py-0.5 text-accent-fg">+18</span>}
            </p>

            <h1 className="font-display-tight text-[clamp(2.25rem,5vw,4.25rem)] font-bold">{title(manga)}</h1>

            {manga.titleJapanese && (
              <p lang="ja" className="font-jp text-base font-medium tracking-[0.12em] text-muted">{manga.titleJapanese}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {manga.score && (
              <p className="flex items-center gap-2">
                <Icon name="star" className="size-6 text-data" />
                <span className="font-display text-3xl font-bold leading-none tnum">{Number(manga.score).toFixed(1)}</span>
                {manga.scoredBy && (
                  <span className="text-xs leading-tight text-muted tnum">{manga.scoredBy.toLocaleString('es')}<br />votos</span>
                )}
              </p>
            )}

            <ul className="flex flex-wrap gap-2">
              {manga.genres?.map((genre) => (
                <li key={genre.id}>
                  <Link
                    to={`/manga?genres=${genre.malId ?? ''}`}
                    className="cut-xs relative block px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-fg/85 cut-ring [--ring-color:color-mix(in_oklab,var(--fg)_25%,transparent)] transition-colors hover:bg-accent hover:text-accent-fg hover:[--ring-color:var(--accent)]"
                  >
                    {genre.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {read ? (
              <Button
                as={Link}
                to={readPath(manga.mal_id, read.number, read.language)}
                size="xl"
                color="accent"
                className="max-sm:w-full"
                icon={<Icon name="book" className="size-5" />}
              >
                {read.resume ? `Continuar · Cap. ${read.number}${read.page > 1 ? ` · pág. ${read.page}` : ''}` : `Leer · Cap. ${read.number}`}
              </Button>
            ) : (
              <p className="cut-sm cut-ring relative inline-flex items-center gap-2.5 bg-surface-2/80 px-5 py-3 font-mono text-xs uppercase tracking-wider text-muted [--ring-color:var(--line)]">
                <Icon name="info" className="size-4.5" />
                Aún no hay capítulos disponibles
              </p>
            )}

            {auth && library && (
              <>
                <div className="min-w-44 max-sm:flex-1">
                  <Select
                    size="xl"
                    full
                    value={library.status ?? ''}
                    onChange={onStatus}
                    placeholder="Añadir a mi lista"
                    data={[...LIST_STATUS, ...(library.status ? [{ value: '__remove', label: 'Quitar de mi lista' }] : [])]}
                  />
                </div>

                <button
                  type="button"
                  onClick={onFavorite}
                  aria-pressed={library.favorited}
                  aria-label={library.favorited ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className={clsx(
                    'cut cut-ring cut-focus relative grid size-14 cursor-pointer place-items-center backdrop-blur-md transition-[background-color,transform,color] duration-200 active:scale-90',
                    library.favorited
                      ? 'bg-accent text-accent-fg [--ring-color:var(--accent)]'
                      : 'bg-fg/10 text-fg [--ring-color:color-mix(in_oklab,var(--fg)_25%,transparent)] hover:bg-fg/20',
                  )}
                >
                  <Icon name="heart" className={clsx('size-5', library.favorited && 'fill-current')} />
                </button>

                <div className="w-28">
                  <Select size="xl" full value={library.score ?? ''} onChange={onScore} placeholder="Mi nota" data={SCORES} />
                </div>
              </>
            )}
          </div>

          {text && (
            <div className="flex max-w-2xl flex-col items-start gap-2">
              <p className={clsx('text-[15px] leading-relaxed text-fg/80', !expanded && long && 'line-clamp-4')}>{text}</p>
              {long && (
                <button type="button" onClick={() => setExpanded((prev) => !prev)} className="cursor-pointer text-sm font-semibold text-accent-text hover:underline">
                  {expanded ? 'Leer menos' : 'Leer más'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="gutter pb-2">
        <dl className="grid grid-cols-2 gap-x-8 sm:grid-cols-3 lg:grid-cols-4">
          <Fact label="Autores" value={authors} />
          <Fact label="Estado" value={STATUS_LABEL[manga.status] ?? manga.status} />
          <Fact label="Capítulos" value={manga.chaptersCount} />
          <Fact label="Volúmenes" value={manga.volumes} />
          <Fact label="Publicación" value={published} />
          <Fact label="Revista" value={manga.serialization?.map((magazine) => magazine.name).join(', ')} />
          <Fact label="Ranking" value={manga.rank && `#${manga.rank.toLocaleString('es')}`} />
          <Fact label="Miembros" value={manga.members?.toLocaleString('es')} />
        </dl>
      </div>
    </header>
  )
}

export default MangaHeader
