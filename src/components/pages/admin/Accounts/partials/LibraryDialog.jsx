import React from 'react'
import api from '../../../../../api/axios'
import { API_ROUTES } from '../../../../../api/routes'
import { Button, Dialog, Tabs, Tag } from '../../../../material'
import NoData from '../../../../shared/NoData'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS = {
  watching: 'Viendo',
  planned: 'Pendiente',
  completed: 'Completado',
  on_hold: 'En pausa',
  dropped: 'Abandonado',
};

// ─── LibraryDialog ────────────────────────────────────────────────────────────

// Lo que una cuenta tiene guardado: su lista (con estado), favoritos y las notas que puso.
const LibraryDialog = ({ account, open, onClose }) => {

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [tab, setTab] = React.useState('watchlist');

  React.useEffect(() => {
    if (!open || !account) return;

    setData(null);
    setError(null);
    setTab('watchlist');

    api.get(`${API_ROUTES.ADMIN}/accounts/${account.id}/library`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [open, account?.id]);

  const items = [
    { value: 'watchlist', label: `Lista${data ? ` (${data.watchlist.length})` : ''}` },
    { value: 'favorites', label: `Favoritos${data ? ` (${data.favorites.length})` : ''}` },
    { value: 'ratings', label: `Notas${data ? ` (${data.ratings.length})` : ''}` },
  ];

  const rows = data?.[tab] ?? [];

  const badge = (row) => {
    if (tab === 'watchlist') return <Tag color="outline">{STATUS[row.status] ?? row.status}</Tag>;
    if (tab === 'ratings') return <Tag color="accent">{row.score}/10</Tag>;
    return null;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={`Biblioteca de ${account?.username ?? ''}`}
      actions={<Button color="ghost" size="sm" onClick={onClose}>Cerrar</Button>}
    >
      <Tabs items={items} value={tab} onChange={setTab} />

      {error && <p className="text-xs text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (rows.length ? (
        <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 border border-line bg-bg/40 p-2">
              {row.anime?.image && <img src={row.anime.image} alt="" loading="lazy" className="h-14 w-10 shrink-0 object-cover" />}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{row.anime?.title ?? 'Anime eliminado'}</p>
                <p className="truncate text-[11px] text-muted">
                  {[row.anime?.type, row.anime?.year, row.anime?.episodesCount ? `${row.anime.episodesCount} eps` : null].filter(Boolean).join(' · ')}
                </p>
              </div>

              {badge(row)}
            </li>
          ))}
        </ul>
      ) : (
        <NoData message="Sin elementos" />
      ))}
    </Dialog>
  )
}

export default LibraryDialog
