import React from 'react'
import { Link } from 'react-router-dom'
import admin from '../../../../../services/billing.admin.services'
import { Donut } from './Charts'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const COLORS = ['var(--accent)', 'var(--data)', 'var(--fg)', 'var(--muted)'];

const money = (cents, currency) =>
  new Intl.NumberFormat('es', { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(cents / 100);

const joined = (byCurrency) => Object.entries(byCurrency).map(([currency, cents]) => money(cents, currency)).join(' · ') || '—';

const month = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString('es', { month: 'short', timeZone: 'UTC' });

const Kpi = ({ label, value, hint = null }) => (
  <div className="flex flex-col gap-1 border border-line bg-surface p-4">
    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{label}</span>
    <span className="font-display text-2xl font-bold tnum">{value}</span>
    {hint && <span className="text-xs text-muted">{hint}</span>}
  </div>
);

// Altas y bajas por mes, en dos columnas por mes. Altura relativa al mayor valor.
const Monthly = ({ series }) => {
  const top = Math.max(1, ...series.flatMap((item) => [item.created, item.ended]));

  return (
    <div className="flex h-44 items-end gap-3" role="img" aria-label="Altas y bajas por mes">
      {series.map((item) => (
        <div key={item.day} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2">
          <div className="flex flex-1 items-end justify-center gap-1">
            {[[item.created, 'bg-accent', 'Altas'], [item.ended, 'bg-data', 'Bajas']].map(([value, color, label]) => (
              <div key={label} title={`${label}: ${value}`} className="flex h-full w-full max-w-6 flex-col items-center justify-end gap-1">
                <span className="font-mono text-[10px] text-muted tnum">{value || ''}</span>
                <div className={`${color} w-full`} style={{ height: `${(value / top) * 80}%`, minHeight: value ? 2 : 0 }} />
              </div>
            ))}
          </div>
          <span className="text-center font-mono text-[10px] uppercase text-muted">{month(item.day)}</span>
        </div>
      ))}
    </div>
  )
}

const Legend = ({ parts }) => (
  <ul className="flex flex-col gap-2 text-sm">
    {parts.map((part) => (
      <li key={part.label} className="flex items-center gap-3">
        <span className="size-3 shrink-0" style={{ background: part.color }} />
        <span className="font-semibold tnum">{part.value} <span className="font-normal text-muted">{part.label}</span></span>
      </li>
    ))}
  </ul>
)

// ─── SubscriptionStats ────────────────────────────────────────────────────────

// Salud del negocio de suscripciones en el panel: ingreso recurrente, altas y bajas, y de que
// planes e intervalos son los suscriptores. Se calcula en el servidor sobre la tabla de suscripciones.
const SubscriptionStats = () => {

  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    admin.stats().then(setData).catch((err) => setError(err.response?.data?.message ?? err.message));
  }, []);

  const plans = data && Object.entries(data.byPlan).map(([label, value], index) => ({ label, value, color: COLORS[index % COLORS.length] }));
  const intervals = data && [
    { label: 'Mensuales', value: data.byInterval.month ?? 0, color: COLORS[0] },
    { label: 'Anuales', value: data.byInterval.year ?? 0, color: COLORS[1] },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl">Suscripciones</h2>
        <Link to="/admin/subscribers" className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent-text hover:underline">Ver suscriptores</Link>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Suscriptores" value={data.live} hint={`${data.paying} de pago · ${data.manual} manuales`} />
            <Kpi label="Ingreso mensual" value={joined(data.mrr)} hint={`${joined(data.arr)} al año`} />
            <Kpi label="Conversión" value={`${data.conversion}%`} hint="cuentas con plan" />
            <Kpi label="Bajas (30 días)" value={`${data.churn}%`} hint={`${data.lost30} bajas · ${data.new30} altas`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex min-w-0 flex-col gap-4 border border-line bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Altas y bajas · últimos 6 meses</p>
                <p className="flex items-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 bg-accent" />Altas</span>
                  <span className="flex items-center gap-1.5"><span className="size-2.5 bg-data" />Bajas</span>
                </p>
              </div>

              <Monthly series={data.series} />

              <ul className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-3 text-xs text-muted">
                <li><b className="text-fg tnum">{data.pastDue}</b> con pago pendiente</li>
                <li><b className="text-fg tnum">{data.ending}</b> no se renovarán</li>
                <li><b className="text-fg tnum">{data.renewing7}</b> renuevan en 7 días</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-6 border border-line bg-surface p-5 lg:flex-col lg:items-start">
              <div className="flex items-center gap-5">
                <Donut parts={plans} total={data.live} caption="activos" />
                <Legend parts={plans} />
              </div>

              <Legend parts={intervals} />
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default SubscriptionStats
