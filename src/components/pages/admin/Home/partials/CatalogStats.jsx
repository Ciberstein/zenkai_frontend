import React from 'react'
import { Tabs } from '../../../../material'
import stats from '../../../../../services/stats.services'
import { Donut } from './Charts'

const Row = ({ item, children }) => (
  <li className="flex min-w-0 items-center gap-3 border border-line bg-bg/40 px-3 py-2 text-sm">
    <a href={`/anime/${item.malId}`} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-semibold hover:text-accent-text hover:underline">
      {item.title}
    </a>
    {children}
  </li>
);

// Que titulos tienen episodios reproducibles y cuales no.
const CatalogStats = () => {

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [tab, setTab] = React.useState('partial');

  React.useEffect(() => {
    stats.catalog()
      .then(setData)
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, []);

  const parts = data && [
    { label: 'Completos', value: data.complete, color: 'var(--accent)' },
    { label: 'Parciales', value: data.partial, color: 'var(--data)' },
    { label: 'Sin episodios', value: data.none, color: 'var(--surface-2)' },
  ];

  const percent = (value) => (data?.total ? `${((value / data.total) * 100).toFixed(1)}%` : '—');

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl">Catálogo y episodios</h2>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (
        <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
          <div className="flex flex-wrap items-center gap-6 border border-line bg-surface p-5">
            <Donut parts={parts} total={data.total} caption="títulos" />

            <ul className="flex flex-col gap-3 text-sm">
              {parts.map((part) => (
                <li key={part.label} className="flex items-center gap-3">
                  <span className="size-3 shrink-0 ring-1 ring-inset ring-line" style={{ background: part.color }} />
                  <span className="flex flex-col">
                    <span className="font-semibold tnum">{part.value.toLocaleString('es')} <span className="font-normal text-muted">{part.label}</span></span>
                    <span className="font-mono text-[11px] text-muted tnum">{percent(part.value)}</span>
                  </span>
                </li>
              ))}
              <li className="border-t border-line pt-2 font-mono text-[11px] uppercase tracking-wider text-muted tnum">
                {data.episodes.toLocaleString('es')} episodios reproducibles
              </li>
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-3 border border-line bg-surface p-4 sm:p-5">
            <Tabs
              className="self-start"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'partial', label: `Incompletos (${data.partial})` },
                { value: 'missing', label: 'Sin episodios · populares' },
              ]}
            />

            <ul className="flex h-72 flex-col gap-2 overflow-y-auto pr-1">
              {tab === 'partial' && (data.partialList.length ? data.partialList.map((item) => (
                <Row key={item.malId} item={item}>
                  <span className="h-1.5 w-24 shrink-0 bg-surface-2">
                    <span className="block h-full bg-accent" style={{ width: `${(item.playable / item.total) * 100}%` }} />
                  </span>
                  <span className="w-16 shrink-0 text-right font-mono text-xs text-muted tnum">{item.playable}/{item.total}</span>
                </Row>
              )) : <li className="text-sm text-muted">No hay títulos a medias.</li>)}

              {tab === 'missing' && data.missingList.map((item) => (
                <Row key={item.malId} item={item}>
                  <span className="shrink-0 font-mono text-xs text-muted tnum">{item.total ? `${item.total} eps` : '—'}</span>
                </Row>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

export default CatalogStats
