import React from 'react'
import { useSelector } from 'react-redux'
import { API_ROUTES } from '../../../../api/routes'
import api from '../../../../api/axios'
import { Button, Input, Select, Tag } from '../../../material'
import Avatar from '../../../shared/Avatar'
import NoData from '../../../shared/NoData'
import formatDate from '../../../../utils/formatDate'
import useDebounce from '../../../../../hooks/useDebounce'

// ─── Constants ────────────────────────────────────────────────────────────────

const KINDS = [
  { value: 'anime', label: 'Anime' },
  { value: 'manga', label: 'Manga' },
];

const SCOPES = {
  anime: [
    { value: '', label: 'Todos' },
    { value: 'episode', label: 'De episodios' },
    { value: 'anime', label: 'De la serie' },
  ],
  manga: [
    { value: '', label: 'Todos' },
    { value: 'chapter', label: 'De capítulos' },
    { value: 'manga', label: 'De la ficha' },
  ],
};

const SPOILER = [
  { value: '', label: 'Con y sin spoiler' },
  { value: '1', label: 'Solo spoilers' },
];

// ─── Row ──────────────────────────────────────────────────────────────────────

const Row = ({ comment, mine, onSpoiler, onRemove }) => {

  // Borrar pide confirmar con un segundo clic: es irreversible y la fila queda a un dedo del boton.
  const [sure, setSure] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const author = comment.account;
  const run = async (fn) => {
    setBusy(true);
    try { await fn(); } finally { setBusy(false); setSure(false); }
  };

  return (
    <li className="flex gap-3.5 border border-line bg-surface p-4">
      <Avatar src={author?.profile?.avatar} name={author?.username} />

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
          <span className="font-semibold">{author?.profile?.nickname ?? author?.username ?? 'Cuenta eliminada'}</span>
          {author?.username && <span className="text-xs text-muted">@{author.username}</span>}
          {author?.status === 'banned' && <Tag color="danger">Suspendida</Tag>}
          <span className="text-xs text-muted">{formatDate(comment.createdAt)}</span>
        </p>

        <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
          {comment.manga ? (
            <a href={`/manga/${comment.manga.malId}`} target="_blank" rel="noopener noreferrer" className="normal-case tracking-normal text-accent-text hover:underline">
              {comment.manga.title}
            </a>
          ) : comment.anime ? (
            <a href={`/anime/${comment.anime.malId}`} target="_blank" rel="noopener noreferrer" className="normal-case tracking-normal text-accent-text hover:underline">
              {comment.anime.title}
            </a>
          ) : 'Obra eliminada'}
          {comment.chapter && (
            <a href={`/manga/${comment.manga?.malId}/read/${comment.chapter.number}`} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">
              · Capítulo {comment.chapter.number}
            </a>
          )}
          {comment.episode && (
            <a href={`/watch/${comment.anime?.malId}/${comment.episode.number}`} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">
              · Episodio {comment.episode.number}
            </a>
          )}
          {comment.spoiler && <Tag color="danger">Spoiler</Tag>}
        </p>

        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-fg/85">{comment.body}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button color="glass" size="sm" disabled={busy || !mine} onClick={() => run(() => onSpoiler(comment))}>
            {comment.spoiler ? 'Quitar spoiler' : 'Marcar spoiler'}
          </Button>

          {sure ? (
            <>
              <Button color="danger" size="sm" disabled={busy || !mine} onClick={() => run(() => onRemove(comment))}>Confirmar</Button>
              <Button color="ghost" size="sm" onClick={() => setSure(false)}>Cancelar</Button>
            </>
          ) : (
            <Button color="danger" size="sm" disabled={busy || !mine} onClick={() => setSure(true)}>Eliminar</Button>
          )}

          {!mine && <span className="text-xs text-muted">De alguien con más autoridad: no se puede moderar</span>}
        </div>
      </div>
    </li>
  )
}

// ─── CommentsPage ─────────────────────────────────────────────────────────────

// Moderacion de comentarios (moderador y administrador): buscar, marcar spoiler y eliminar.
export const CommentsPage = () => {

  const me = useSelector(state => state.account);

  const [query, setQuery] = React.useState('');
  const debounced = useDebounce(query);
  const [kind, setKind] = React.useState('anime');
  const [scope, setScope] = React.useState('');
  const [spoiler, setSpoiler] = React.useState('');
  const [page, setPage] = React.useState(1);

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  // Un filtro nuevo vuelve a la primera pagina.
  React.useEffect(() => { setPage(1); }, [debounced, scope, spoiler, kind]);

  // Cada tipo tiene sus propios ambitos: al cambiar, el filtro anterior ya no vale.
  const changeKind = (value) => { setKind(value); setScope(''); setData(null); };

  const base = `${API_ROUTES.ADMIN}/comments${kind === 'manga' ? '/manga' : ''}`;

  const load = React.useCallback(() => {
    return api.get(base, { params: { q: debounced || undefined, scope: scope || undefined, spoiler: spoiler || undefined, page } })
      .then((res) => { setData(res.data); setError(null); })
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [base, debounced, scope, spoiler, page]);

  React.useEffect(() => { load(); }, [load]);

  const onSpoiler = async (comment) => {
    await api.patch(`${base}/${comment.id}`, { spoiler: !comment.spoiler });
    await load();
  };

  const onRemove = async (comment) => {
    await api.delete(`${base}/${comment.id}`);
    // Si era el ultimo de la pagina, se retrocede una para no quedarse en una vacia.
    if (data.data.length === 1 && page > 1) setPage(page - 1);
    else await load();
  };

  const pages = data?.pagination?.pages ?? 1;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-3xl md:text-4xl">Comentarios</h1>
        {data && <span className="font-mono text-xs uppercase tracking-wider text-muted tnum">{data.pagination.total.toLocaleString('es')} en total</span>}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Input
          name="q"
          placeholder="Buscar en el texto o por usuario"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full sm:max-w-xs"
        />
        <Select value={kind} onChange={changeKind} data={KINDS} className="min-w-32" />
        <Select value={scope} onChange={setScope} data={SCOPES[kind]} className="min-w-40" />
        <Select value={spoiler} onChange={setSpoiler} data={SPOILER} className="min-w-48" />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (data.data.length ? (
        <>
          <ul className="flex flex-col gap-3">
            {data.data.map((comment) => (
              <Row
                key={comment.id}
                comment={comment}
                mine={comment.account?.id === me?.id || (comment.account?.authority ?? 0) <= me?.authority}
                onSpoiler={onSpoiler}
                onRemove={onRemove}
              />
            ))}
          </ul>

          <nav aria-label="Paginación" className="flex items-center gap-3">
            <Button color="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Anterior</Button>
            <span className="text-xs font-bold uppercase tracking-widest text-muted">{page} / {pages}</span>
            <Button color="ghost" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Siguiente →</Button>
          </nav>
        </>
      ) : (
        <NoData message="Sin comentarios para mostrar" />
      ))}
    </div>
  )
}
