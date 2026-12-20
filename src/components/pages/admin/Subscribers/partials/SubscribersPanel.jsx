import React from 'react'
import admin from '../../../../../services/billing.admin.services'
import { Button, Select, Tag } from '../../../../material'
import NoData from '../../../../shared/NoData'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS = {
  active: 'Activa',
  trialing: 'En prueba',
  past_due: 'Pago pendiente',
  canceled: 'Cancelada',
  expired: 'Caducada',
};

const FILTER_STATUS = [{ value: '', label: 'Todos los estados' }, ...Object.entries(STATUS).map(([value, label]) => ({ value, label }))];
const FILTER_SOURCE = [{ value: '', label: 'Todo origen' }, { value: 'stripe', label: 'Stripe' }, { value: 'manual', label: 'Manual' }];

const money = (cents, currency) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);

const date = (value) => new Date(value).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

const Stat = ({ label, value }) => (
  <div className="flex flex-col gap-1 border border-line bg-surface p-4">
    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{label}</span>
    <span className="text-2xl font-semibold tnum">{value}</span>
  </div>
);

// ─── SubscribersPanel ─────────────────────────────────────────────────────────

const SubscribersPanel = () => {

  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [source, setSource] = React.useState('');
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    admin.subscribers({ status: status || undefined, source: source || undefined, page })
      .then((res) => { setData(res); setFailed(false); })
      .catch(() => setFailed(true));
  }, [status, source, page]);

  const pick = (setter) => (value) => { setter(value); setPage(1); };

  if (failed) return <NoData message="No se pudieron cargar los suscriptores." />;
  if (!data) return <p className="text-sm text-muted">Cargando…</p>;

  const { stats } = data;
  const mrr = Object.entries(stats.mrr).map(([currency, cents]) => money(cents, currency)).join(' · ') || '—';

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Activas" value={stats.active} />
        <Stat label="Pago pendiente" value={stats.pastDue} />
        <Stat label="Canceladas" value={stats.canceled + stats.expired} />
        <Stat label="Ingreso mensual" value={mrr} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Select size="sm" value={status} onChange={pick(setStatus)} data={FILTER_STATUS} className="min-w-44" />
        <Select size="sm" value={source} onChange={pick(setSource)} data={FILTER_SOURCE} className="min-w-36" />
      </div>

      {data.data.length === 0 ? <NoData message="Sin suscripciones para mostrar" /> : (
        <ul className="flex flex-col gap-2">
          {data.data.map((row) => (
            <li key={row.id} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 border border-line bg-surface px-4 py-3 text-sm">
              <div className="flex min-w-0 flex-1 basis-48 flex-col">
                <span className="truncate font-semibold">{row.username ?? `Cuenta ${row.accountId}`}</span>
                <span className="truncate font-mono text-[11px] text-muted">{row.email}</span>
              </div>

              <span className="w-28 shrink-0">{row.plan} · {row.interval === 'year' ? 'anual' : 'mensual'}</span>
              <Tag color={row.active ? 'accent' : 'outline'}>{STATUS[row.status] ?? row.status}</Tag>
              <Tag color="outline">{row.source === 'stripe' ? 'Stripe' : 'Manual'}</Tag>

              <span className="ml-auto text-xs text-muted">
                {row.cancelAtPeriodEnd ? 'termina' : row.active ? 'renueva' : 'venció'} {date(row.currentPeriodEnd)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {data.pages > 1 && (
        <div className="flex items-center gap-3 self-end">
          <Button size="sm" color="soft" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span className="text-xs text-muted tnum">{page} / {data.pages}</span>
          <Button size="sm" color="soft" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Siguiente</Button>
        </div>
      )}
    </div>
  )
}

export default SubscribersPanel
