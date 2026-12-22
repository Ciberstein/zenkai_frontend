import React from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'
import Pager from '../../../../shared/Pager'
import { untilDate, languageName, readPath } from '../../../../../utils/manga.util'

const PER_PAGE = 30;

const formatDate = (iso) => {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : null;
};

// ─── ChapterRow ───────────────────────────────────────────────────────────────

const ChapterRow = ({ malId, chapter }) => {

  const history = chapter.history;
  const done = Boolean(history?.completed);
  const inProgress = history && !done && history.page > 1;
  const percent = history?.pages ? Math.round((history.page / history.pages) * 100) : 0;
  const date = formatDate(chapter.publishedAt);

  const body = (
    <>
      <span className="w-14 shrink-0 font-display text-xl font-bold tnum sm:w-20 sm:text-2xl">{Number(chapter.number)}</span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={clsx('truncate text-sm font-semibold sm:text-[15px]', done && 'text-muted')}>
          {chapter.title ?? `Capítulo ${Number(chapter.number)}`}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          {chapter.volume && <span>Vol. {chapter.volume}</span>}
          <span className="tnum">{chapter.pageCount} págs.</span>
          {date && <span>{date}</span>}
          {inProgress && <span className="text-accent-text tnum">Pág. {history.page}/{history.pages}</span>}
        </span>
      </span>

      {chapter.early ? (
        <span className="inline-flex shrink-0 items-center gap-1.5 bg-surface-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted" title={`Acceso adelantado para Premium+ hasta el ${untilDate(chapter.earlyUntil)}`}>
          <Icon name="lock" className="size-3.5" />
          Premium+ · {untilDate(chapter.earlyUntil)}
        </span>
      ) : done ? (
        <span className="grid size-7 shrink-0 place-items-center bg-surface-2 text-accent-text" aria-label="Leído"><Icon name="check" className="size-4" /></span>
      ) : (
        <Icon name="chevron-right" className="size-5 shrink-0 text-muted transition-transform group-hover/ch:translate-x-1" />
      )}

      {inProgress && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-line">
          <span className="block h-full bg-accent" style={{ width: `${percent}%` }} />
        </span>
      )}
    </>
  );

  const classes = 'group/ch relative flex items-center gap-3 border border-line bg-surface/60 px-4 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent sm:gap-4';

  return (
    <li>
      {chapter.early
        ? <div className={clsx(classes, 'opacity-70')}>{body}</div>
        : <Link to={readPath(malId, chapter.number, chapter.language)} className={clsx(classes, 'hover:bg-surface-2/70')}>{body}</Link>}
    </li>
  )
}

// ─── ChapterList ──────────────────────────────────────────────────────────────

// Lista completa (llega de una sola peticion, con los campos justos) paginada en el cliente.
const ChapterList = ({ malId, chapters = [], loading = false, languages = [], language = null, onLanguage = () => {} }) => {

  const [sort, setSort] = React.useState('desc');
  const [page, setPage] = React.useState(1);
  const top = React.useRef(null);

  const sorted = React.useMemo(() => (sort === 'asc' ? chapters : [...chapters].reverse()), [chapters, sort]);
  const pages = Math.ceil(sorted.length / PER_PAGE) || 1;
  const visible = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  if (!loading && !chapters.length) return null;

  return (
    <section ref={top} className="flex scroll-mt-[calc(var(--nav-h)+1rem)] flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-3 text-[24px] md:text-[32px]">
          Capítulos
          {chapters.length > 0 && <span className="text-sm font-medium text-muted tnum">{chapters.length}</span>}
        </h2>

        {languages.length > 1 && (
          <label className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted">
            Idioma
            <select
              value={language ?? ''}
              onChange={(event) => { onLanguage(event.target.value); setPage(1); }}
              className="cursor-pointer border border-line bg-surface px-2 py-1.5 text-xs normal-case tracking-normal text-fg"
            >
              {languages.map((item) => <option key={item.code} value={item.code}>{languageName(item.code, item.label)}</option>)}
            </select>
          </label>
        )}

        {chapters.length > 1 && (
          <button
            type="button"
            onClick={() => { setSort((prev) => (prev === 'asc' ? 'desc' : 'asc')); setPage(1); }}
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-fg"
          >
            <Icon name="chevron-right" className={clsx('size-4 transition-transform', sort === 'desc' ? '-rotate-90' : 'rotate-90')} />
            {sort === 'asc' ? 'Del primero' : 'Más recientes'}
          </button>
        )}
      </div>

      <ol className={clsx('grid gap-2 transition-opacity lg:grid-cols-2', loading && 'opacity-50')}>
        {visible.map((chapter) => <ChapterRow key={chapter.id} malId={malId} chapter={chapter} />)}
      </ol>

      <Pager page={page} pages={pages} onChange={setPage} anchor={top} />
    </section>
  )
}

export default ChapterList
