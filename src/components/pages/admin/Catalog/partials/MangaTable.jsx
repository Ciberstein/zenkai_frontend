import React from 'react'
import { Link } from 'react-router-dom'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Button, Dialog, Input, Select, Switch } from '../../../../material'
import NoData from '../../../../shared/NoData'

// ─── Constants ────────────────────────────────────────────────────────────────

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

// ─── MangaTable ───────────────────────────────────────────────────────────────

// Tabla del manga dentro del catalogo del panel: ocultar, sentido de lectura y acceso a los capitulos.
// `query` ya viene con debounce; el dialogo de importar lo abre el boton "+ Importar" de la pagina.
export const MangaTable = ({ query, open, onClose }) => {

  const [page, setPage] = React.useState(1);

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => { setPage(1); }, [query]);

  const load = React.useCallback(() => {
    return api.get(BASE, { params: { q: query || undefined, page } })
      .then((res) => { setData(res.data); setError(null); })
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [query, page]);

  React.useEffect(() => { load(); }, [load]);

  const patch = async (row, change) => {
    await api.patch(`${BASE}/${row.id}`, change);
    await load();
  };

  const pages = data?.pagination?.pages ?? 1;

  return (
    <>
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
        <NoData message={query ? 'Sin resultados' : 'Todavía no hay manga: importa uno o espera a la sincronización diaria'} />
      ))}

      <ImportDialog open={open} onClose={onClose} onDone={load} />
    </>
  )
}
