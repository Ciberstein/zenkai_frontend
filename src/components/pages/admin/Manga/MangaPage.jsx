import React from 'react'
import { Link } from 'react-router-dom'
import { API_ROUTES } from '../../../../api/routes'
import api from '../../../../api/axios'
import { Button, Dialog, Input, Select, Switch } from '../../../material'
import NoData from '../../../shared/NoData'
import useDebounce from '../../../../../hooks/useDebounce'

// ─── Constants ────────────────────────────────────────────────────────────────

const FILTERS = [
  { value: '', label: 'Todo el catálogo' },
  { value: 'loaded', label: 'Con capítulos' },
  { value: 'hidden', label: 'Ocultos' },
];

const DIRECTIONS = [
  { value: 'rtl', label: 'Derecha → izquierda' },
  { value: 'ltr', label: 'Izquierda → derecha' },
];

const BASE = `${API_ROUTES.ADMIN}/manga`;

// ─── ImportDialog ─────────────────────────────────────────────────────────────

// Se pide el MAL id a mano, igual que con el anime: es el identificador con el que responde la API.
const ImportDialog = ({ open, onClose, onDone }) => {

  const [malId, setMalId] = React.useState('');
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.post(`${BASE}/sync/${malId.trim()}`);
      setMalId('');
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo importar ese manga');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Importar manga desde MyAnimeList"
      actions={
        <>
          <Button color="ghost" size="sm" onClick={onClose}>Cancelar</Button>
          <Button size="sm" disabled={!malId.trim()} loading={loading} onClick={submit}>Importar</Button>
        </>
      }
    >
      {error && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{error}</p>
      )}

      <Input full autoFocus name="malId" label="MAL ID" value={malId} onChange={(event) => setMalId(event.target.value)} />
      <p className="text-xs text-muted">Ej: 2 para Berserk. Si ya existe, se refresca su ficha.</p>
    </Dialog>
  )
}

// ─── MangaPage ────────────────────────────────────────────────────────────────

// Catalogo de manga del panel (moderador y administrador): ocultar, sentido de lectura y acceso a los capitulos.
export const MangaPage = () => {

  const [query, setQuery] = React.useState('');
  const debounced = useDebounce(query);
  const [filter, setFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [open, setOpen] = React.useState(false);

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => { setPage(1); }, [debounced, filter]);

  const load = React.useCallback(() => {
    const params = {
      q: debounced || undefined,
      loaded: filter === 'loaded' ? 1 : undefined,
      visible: filter === 'hidden' ? 0 : undefined,
      page,
    };

    return api.get(BASE, { params })
      .then((res) => { setData(res.data); setError(null); })
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [debounced, filter, page]);

  React.useEffect(() => { load(); }, [load]);

  const patch = async (row, change) => {
    await api.patch(`${BASE}/${row.id}`, change);
    await load();
  };

  const pages = data?.pagination?.pages ?? 1;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-4xl">Manga</h1>
          {data && <span className="font-mono text-xs uppercase tracking-wider text-muted tnum">{data.pagination.total.toLocaleString('es')} en total</span>}
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>+ Importar</Button>
      </header>

      <div className="flex flex-wrap items-end gap-3">
        <Input name="q" placeholder="Buscar por título" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full sm:max-w-xs" />
        <Select value={filter} onChange={setFilter} data={FILTERS} className="min-w-44" />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (data.data.length ? (
        <>
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-190 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface/60">
                  {['Título', 'MAL', 'Tipo', 'Capítulos', 'Lectura', 'Visible', ''].map((head) => (
                    <th key={head} className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted">{head}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {data.data.map((row) => {
                  const loaded = Number(row.chapterCount);
                  return (
                    <tr key={row.id} className="border-b border-line/50 transition-colors last:border-0 hover:bg-surface/50">
                      <td className="px-3 py-2 font-bold">
                        <span className={loaded ? 'border-l-2 border-accent-text pl-2' : 'pl-2.5'}>{row.title}</span>
                        {row.adult && <span className="ml-2 border border-red-500/60 px-1.5 py-0.5 align-middle font-mono text-[10px] font-normal tracking-widest text-red-400">+18</span>}
                      </td>
                      <td className="px-3 py-2 text-muted">{row.malId}</td>
                      <td className="px-3 py-2 text-muted">{row.type}</td>
                      <td className="px-3 py-2 text-muted tnum">{loaded ? `${row.visibleChapters} / ${loaded}` : '—'}</td>
                      <td className="px-3 py-2">
                        <Select size="sm" value={row.readingDirection} onChange={(value) => patch(row, { readingDirection: value })} data={DIRECTIONS} className="min-w-44" />
                      </td>
                      <td className="px-3 py-2">
                        <Switch checked={row.visible} onChange={(checked) => patch(row, { visible: checked })} />
                      </td>
                      <td className="px-3 py-2">
                        <Link to={`/admin/manga/${row.id}`} className="text-[11px] font-bold uppercase tracking-widest underline hover:text-accent-text">
                          Capítulos
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <nav aria-label="Paginación" className="flex items-center gap-3">
            <Button color="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Anterior</Button>
            <span className="text-xs font-bold uppercase tracking-widest text-muted">{page} / {pages}</span>
            <Button color="ghost" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Siguiente →</Button>
          </nav>
        </>
      ) : (
        <NoData message={filter || debounced ? 'Sin resultados' : 'Todavía no hay manga: importa uno o espera a la sincronización diaria'} />
      ))}

      <ImportDialog open={open} onClose={() => setOpen(false)} onDone={load} />
    </div>
  )
}
