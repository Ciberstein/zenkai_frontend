import React from 'react'
import { Tabs } from '../../../../material'
import stats from '../../../../../services/stats.services'
import { BarChart } from './Charts'

const RANGES = [
  { value: 7, label: '7 días' },
  { value: 30, label: '30 días' },
  { value: 90, label: '90 días' },
];

const sum = (list = []) => list.reduce((total, item) => total + item.value, 0);

const Card = ({ title, total, children }) => (
  <section className="flex flex-col gap-3 border border-line bg-surface p-4 sm:p-5">
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-lg">{title}</h2>
      {total !== undefined && <span className="font-mono text-xs uppercase tracking-wider text-muted tnum">{total.toLocaleString('es')} en el periodo</span>}
    </div>
    {children}
  </section>
);

// Registros y visualizaciones de usuarios por dia (solo administrador).
const ActivityStats = () => {

  const [days, setDays] = React.useState(30);
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let current = true;
    setError(null);

    stats.activity(days)
      .then((res) => current && setData(res))
      .catch((err) => current && setError(err.response?.data?.message ?? err.message));

    return () => { current = false; };
  }, [days]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Actividad</h2>
        <Tabs items={RANGES} value={days} onChange={setDays} />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Visualizaciones totales', data.totals.views],
              ['Episodios terminados', data.totals.completed],
              [`Espectadores (${days} d)`, data.totals.viewers],
              ['Cuentas', data.totals.accounts],
            ].map(([name, value]) => (
              <div key={name} className="flex flex-col gap-1 border border-line bg-surface p-4">
                <span className="text-xs text-muted">{name}</span>
                <span className="text-2xl font-bold leading-none tnum">{value.toLocaleString('es')}</span>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Visualizaciones" total={sum(data.views)}>
              <BarChart data={data.views} unit="vistas" />
            </Card>

            <Card title="Registros" total={sum(data.registrations)}>
              <BarChart data={data.registrations} color="var(--data)" unit="registros" />
            </Card>

            <Card title="Usuarios activos por día">
              <BarChart data={data.viewers} color="var(--accent-text)" unit="usuarios" />
            </Card>

            <Card title="Más vistos del periodo">
              {data.top.length ? (
                <ol className="flex flex-col gap-2">
                  {data.top.map((item, index) => (
                    <li key={item.malId} className="flex items-center gap-3 text-sm">
                      <span className="w-5 font-mono text-xs text-muted tnum">{index + 1}</span>
                      <a href={`/anime/${item.malId}`} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-semibold hover:text-accent-text hover:underline">
                        {item.title}
                      </a>
                      <span className="font-mono text-xs text-muted tnum">{item.views}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted">Sin visualizaciones en este periodo.</p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

export default ActivityStats
