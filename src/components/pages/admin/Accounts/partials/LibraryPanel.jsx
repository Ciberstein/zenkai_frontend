import React from 'react'
import api from '../../../../../api/axios'
import { API_ROUTES } from '../../../../../api/routes'
import { Tabs, Tag } from '../../../../material'
import NoData from '../../../../shared/NoData'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS = {
  watching: 'Viendo',
  planned: 'Pendiente',
  completed: 'Completado',
  on_hold: 'En pausa',
  dropped: 'Abandonado',
};

// ─── LibraryPanel ─────────────────────────────────────────────────────────────

// El desplegable de una cuenta: su lista (con estado), favoritos y las notas que puso. Alto fijo y
// scroll dentro si crece. Se monta al abrirse, así que la consulta solo ocurre cuando se mira.
const LibraryPanel = ({ accountId }) => {

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [tab, setTab] = React.useState('watchlist');

  React.useEffect(() => {
    api.get(`${API_ROUTES.ADMIN}/accounts/${accountId}/library`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [accountId]);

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
    <div className="flex flex-col gap-3 border-t border-line bg-bg/40 p-3 sm:p-4">
      <Tabs items={items} value={tab} onChange={setTab} className="self-start" />

      {error && <p className="text-xs text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (rows.length ? (
        <ul className="flex h-72 flex-col gap-2 overflow-y-auto pr-1">
          {rows.map((row) => (
            <li key={row.id} className="flex shrink-0 items-center gap-3 border border-line bg-surface p-2">
              {row.anime?.image && <img src={row.anime.image} alt="" loading="lazy" className="h-14 w-10 shrink-0 object-cover" />}

              <div className="min-w-0 flex-1">
                {row.anime?.id ? (
                  <a
                    href={`/admin/catalog/${row.anime.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-sm font-bold transition-colors hover:text-accent-text hover:underline"
                  >
                    {row.anime.title}
                  </a>
                ) : (
                  <p className="truncate text-sm font-bold">{row.anime?.title ?? 'Anime eliminado'}</p>
                )}
                <p className="truncate text-[11px] text-muted">
                  {[row.anime?.type, row.anime?.year, row.anime?.episodesCount ? `${row.anime.episodesCount} eps` : null].filter(Boolean).join(' · ')}
                </p>
              </div>

              {badge(row)}
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid h-72 place-items-center"><NoData message="Sin elementos" /></div>
      ))}
    </div>
  )
}

export default LibraryPanel
