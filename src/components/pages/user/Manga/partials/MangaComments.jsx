import React from 'react'
import { useSelector } from 'react-redux'
import { Button, Checkbox, Select, Textarea } from '../../../../material'
import manga_service from '../../../../../services/manga.services'
import formatDate from '../../../../../utils/formatDate'
import Avatar from '../../../../shared/Avatar'

// Comentarios de la obra, con el capitulo al que se refieren (opcional). Lo escribe el perfil activo.
const MangaComments = ({ malId, auth, chapters = [], all = chapters }) => {

  const account = useSelector(state => state.account);

  const [comments, setComments] = React.useState([]);
  const [body, setBody] = React.useState('');
  const [spoiler, setSpoiler] = React.useState(false);
  const [chapterId, setChapterId] = React.useState('');
  const [revealed, setRevealed] = React.useState([]);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let current = true;
    setComments([]);
    manga_service.comments(malId).then((res) => { if (current && res.data) setComments(res.data); });
    return () => { current = false; };
  }, [malId]);

  const numberOf = React.useMemo(() => new Map(all.map((chapter) => [chapter.id, chapter.number])), [all]);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!body.trim()) return;

    setError(null);
    const res = await manga_service.comment(malId, { body, spoiler, chapterId: chapterId ? Number(chapterId) : null });

    if (res.error) { setError(res.error.message); return; }

    // El POST devuelve la fila cruda; se completa con quien escribe para no recargar la lista.
    setComments((prev) => [{ ...res.data, account: { ...account, profile: account?.profile } , profile: account?.profile }, ...prev]);
    setBody('');
    setSpoiler(false);
  };

  const onRemove = async (comment) => {
    const res = await manga_service.uncomment(comment.id);
    if (!res.error) setComments((prev) => prev.filter((item) => item.id !== comment.id));
  };

  return (
    <section className="flex max-w-3xl flex-col gap-5">
      <h2 className="flex items-baseline gap-3 text-[24px] md:text-[32px]">
        Comentarios
        <span className="font-sans text-sm font-medium text-muted tnum">{comments.length}</span>
      </h2>

      {auth && (
        <form onSubmit={onSubmit} className="hud flex flex-col gap-3 border border-line bg-surface/60 p-4">
          <Textarea full name="body" placeholder="Escribe un comentario" value={body} onChange={(event) => setBody(event.target.value)} />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-4">
              {chapters.length > 0 && (
                <div className="w-48">
                  <Select
                    full
                    size="sm"
                    label="Capítulo"
                    value={chapterId}
                    onChange={setChapterId}
                    placeholder="Toda la obra"
                    data={[{ value: '', label: 'Toda la obra' }, ...[...chapters].reverse().map((chapter) => ({ value: chapter.id, label: `Capítulo ${Number(chapter.number)}` }))]}
                  />
                </div>
              )}
              <Checkbox label="Contiene spoiler" checked={spoiler} onChange={(event) => setSpoiler(event.target.checked)} />
            </div>
            <Button type="submit" size="sm" disabled={!body.trim()}>Publicar</Button>
          </div>
        </form>
      )}

      {!comments.length && (
        <p className="border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
          {auth ? 'Sé el primero en comentar esta obra.' : 'Inicia sesión para comentar esta obra.'}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {comments.map((comment) => {
          const author = comment.account?.profile ?? comment.profile;
          const chapter = comment.chapterId ? numberOf.get(comment.chapterId) : null;

          return (
            <li key={comment.id} className="flex gap-3.5 bg-surface/60 p-4 ring-1 ring-inset ring-line">
              <Avatar src={author?.avatar} name={comment.account?.username} />

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-2 text-sm font-semibold">
                  {author?.nickname ?? comment.account?.username}
                  <span className="text-xs font-normal text-muted">{formatDate(comment.createdAt)}</span>
                  {chapter !== null && chapter !== undefined && <span className="bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-normal uppercase tracking-wider text-muted">Cap. {Number(chapter)}</span>}
                  {comment.account?.id === account?.id && (
                    <button type="button" onClick={() => onRemove(comment)} className="ml-auto cursor-pointer text-xs font-semibold text-red-400 transition-colors hover:text-red-300 hover:underline">
                      Eliminar
                    </button>
                  )}
                </p>

                {comment.spoiler && !revealed.includes(comment.id) ? (
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => [...prev, comment.id])}
                    className="mt-1.5 cursor-pointer border border-red-500/60 px-3 py-1 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500 hover:text-white"
                  >
                    Mostrar spoiler
                  </button>
                ) : (
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-fg/80">{comment.body}</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default MangaComments
