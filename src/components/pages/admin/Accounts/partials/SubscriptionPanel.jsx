import React from 'react'
import api from '../../../../../api/axios'
import { API_ROUTES } from '../../../../../api/routes'
import { Button, Input, Select, Tag } from '../../../../material'

// ─── Constants ────────────────────────────────────────────────────────────────

const PLANS = [
  { value: 'premium', label: 'Premium' },
  { value: 'premium_plus', label: 'Premium +18' },
];

const date = (value) => (value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

// ─── SubscriptionPanel ────────────────────────────────────────────────────────

// Suscripcion de una cuenta en el desplegable de admin: ver la actual y conceder un plan a mano
// durante N dias (cortesia, compensacion, pruebas) o retirarlo. Una suscripcion que cobra Stripe
// no se toca desde aqui: el backend responde 409 y se muestra el motivo.
const SubscriptionPanel = ({ accountId }) => {

  const url = `${API_ROUTES.ADMIN}/accounts/${accountId}/subscription`;

  const [current, setCurrent] = React.useState(undefined);
  const [plan, setPlan] = React.useState('premium');
  const [days, setDays] = React.useState('30');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    api.get(url)
      .then((res) => setCurrent(res.data || null))
      .catch((err) => setError(err.response?.data?.message ?? err.message));
  }, [url]);

  const run = async (request) => {
    setBusy(true);
    setError(null);

    try {
      const res = await request();
      setCurrent(res.data?.plan !== undefined ? res.data : null);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  };

  const grant = () => run(() => api.put(url, { plan, days: Number(days) }));
  const revoke = () => run(async () => {
    await api.delete(url);
    return { data: null };
  });

  return (
    <div className="flex flex-col gap-3 border-t border-line bg-bg/40 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Suscripción</p>

        {current === undefined && !error && <span className="text-sm text-muted">Cargando…</span>}
        {current === null && <Tag color="outline">Sin plan</Tag>}
        {current && (
          <>
            <Tag color={current.active ? 'accent' : 'outline'}>{current.planName ?? current.plan}</Tag>
            <span className="text-xs text-muted">
              {current.source === 'manual' ? 'Manual' : 'Stripe'} · {current.active ? 'vence' : 'venció'} {date(current.currentPeriodEnd)}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Select size="sm" value={plan} onChange={setPlan} data={PLANS} className="min-w-36" />

        <Input
          size="sm"
          type="number"
          min={1}
          max={3650}
          value={days}
          onChange={(event) => setDays(event.target.value)}
          label="Días"
          className="w-24"
        />

        <Button size="sm" onClick={grant} disabled={busy || !Number(days)}>Conceder</Button>

        {current && <Button size="sm" color="danger" onClick={revoke} disabled={busy}>Retirar</Button>}
      </div>

      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

export default SubscriptionPanel
