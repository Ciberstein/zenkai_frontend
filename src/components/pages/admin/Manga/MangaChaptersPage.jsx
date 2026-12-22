import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { API_ROUTES } from '../../../../api/routes'
import api from '../../../../api/axios'
import { Button, Input, Switch, Tag } from '../../../material'
import NoData from '../../../shared/NoData'
import formatDate from '../../../../utils/formatDate'

const BASE = `${API_ROUTES.ADMIN}/manga`;

// `datetime-local` trabaja con la hora del navegador y sin zona: se convierte de ida y vuelta.
const toInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const Row = ({ chapter, onPatch }) => {

  const early = chapter.earlyUntil && new Date(chapter.earlyUntil) > new Date();

  return (
    <tr className="border-b border-line/50 transition-colors last:border-0 hover:bg-surface/50">
      <td className="px-3 py-2 font-bold tnum">{chapter.number}</td>
      <td className="px-3 py-2 text-muted">
        {chapter.title || '—'}
        {chapter.volume ? <span className="ml-2 font-mono text-[11px]">Vol. {chapter.volume}</span> : null}
      </td>
      <td className="px-3 py-2 text-muted tnum">{chapter.pageCount}</td>
      <td className="px-3 py-2 text-muted">{chapter.publishedAt ? formatDate(chapter.publishedAt) : '—'}</td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <Input
            name={`early-${chapter.id}`}
            type="datetime-local"
            size="sm"
            defaultValue={toInput(chapter.earlyUntil)}
            key={chapter.earlyUntil ?? 'none'}
            onBlur={(event) => {
              const value = event.target.value;
              if (value === toInput(chapter.earlyUntil)) return;
              onPatch(chapter, { earlyUntil: value ? new Date(value).toISOString() : null });
            }}
          />
          {early && <Tag color="accent">Premium+</Tag>}
          {chapter.earlyUntil && (
            <Button color="ghost" size="sm" onClick={() => onPatch(chapter, { earlyUntil: null })}>Quitar</Button>
          )}
        </div>
      </td>
      <td className="px-3 py-2">
        <Switch checked={chapter.visible} onChange={(checked) => onPatch(chapter, { visible: checked })} />
      </td>
    </tr>
  )
}

// Capitulos de un manga: publicar u ocultar y fijar el acceso adelantado. Subirlos o borrarlos se hace
// desde la app uploader (pestaña Manga), que es quien gestiona las imagenes.
export const MangaChaptersPage = () => {

  const { id } = useParams();

  const [manga, setManga] = React.useState(null);
  const [chapters, setChapters] = React.useState(null);
  const [error, setError] = React.useState(null);

  const load = React.useCallback(async () => {
    try {
      const [info, list] = await Promise.all([api.get(`${BASE}/${id}`), api.get(`${BASE}/${id}/chapters`)]);
      setManga(info.data);
      setChapters(list.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  const patch = async (chapter, change) => {
    try {
      await api.patch(`${BASE}/chapters/${chapter.id}`, change);
      await load();
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Link to="/admin/catalog?kind=manga" className="text-[11px] font-bold uppercase tracking-widest text-muted hover:text-fg">← Catálogo</Link>
        <h1 className="text-3xl md:text-4xl">{manga?.title ?? 'Capítulos'}</h1>
        {manga && !manga.visible && <p className="text-sm text-red-400">Este manga está oculto: nadie lo ve en la web.</p>}
      </header>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!chapters && !error && <p className="text-sm text-muted">Cargando…</p>}

      {chapters && (chapters.length ? (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-190 border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/60">
                {['N.º', 'Título', 'Págs.', 'Publicado', 'Acceso adelantado hasta', 'Visible'].map((head) => (
                  <th key={head} className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chapters.map((chapter) => <Row key={chapter.id} chapter={chapter} onPatch={patch} />)}
            </tbody>
          </table>
        </div>
      ) : (
        <NoData message="Este manga todavía no tiene capítulos: súbelos desde la app uploader" />
      ))}
    </div>
  )
}
