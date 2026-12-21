import React from 'react'
import admin from '../../../../../services/billing.admin.services'
import { Button, Input, Select, Tag } from '../../../../material'
import NoData from '../../../../shared/NoData'

// ─── Constants ────────────────────────────────────────────────────────────────

const KIND = [{ value: 'percent', label: 'Porcentaje (%)' }, { value: 'amount', label: 'Importe fijo' }];
const DURATION = [
  { value: 'once', label: 'Solo el primer cobro' },
  { value: 'repeating', label: 'Varios meses' },
  { value: 'forever', label: 'Siempre' },
];

const EMPTY = { code: '', kind: 'percent', value: '', duration: 'once', months: '3', maxRedemptions: '', expiresAt: '' };

const discount = (coupon) =>
  `${coupon.percentOff !== null ? `${coupon.percentOff}%` : new Intl.NumberFormat(undefined, { style: 'currency', currency: (coupon.currency ?? 'usd').toUpperCase() }).format(coupon.amountOff / 100)} · ${
    { once: 'primer cobro', forever: 'siempre', repeating: `${coupon.months} meses` }[coupon.duration]
  }`;

const message = (err) => err.response?.data?.message ?? 'No se pudo completar la acción.';

// ─── CouponsPanel ─────────────────────────────────────────────────────────────

const CouponsPanel = () => {

  const [list, setList] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [form, setForm] = React.useState(EMPTY);
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(() => {
    admin.coupons().then((res) => setList(res.data)).catch((err) => setError(message(err)));
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const set = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value?.target ? value.target.value : value }));

  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      await admin.createCoupon({
        code: form.code.trim(),
        kind: form.kind,
        value: form.kind === 'percent' ? Number(form.value) : Math.round(Number(String(form.value).replace(',', '.')) * 100),
        duration: form.duration,
        months: form.duration === 'repeating' ? Number(form.months) : undefined,
        maxRedemptions: form.maxRedemptions ? Number(form.maxRedemptions) : null,
        expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59`).toISOString() : null,
      });

      setForm(EMPTY);
      load();
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  const deactivate = async (id) => {
    setError(null);

    try {
      await admin.deactivateCoupon(id);
      load();
    } catch (err) {
      setError(message(err));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={create} className="flex flex-col gap-4 border border-line bg-surface p-5">
        <h2 className="text-lg">Nuevo cupón</h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Código" value={form.code} onChange={set('code')} placeholder="BIENVENIDA20" required />
          <Select label="Tipo" value={form.kind} onChange={set('kind')} data={KIND} />
          <Input label={form.kind === 'percent' ? 'Descuento (%)' : 'Importe (USD)'} type="number" min="0.01" step="0.01" value={form.value} onChange={set('value')} required />
          <Select label="Duración" value={form.duration} onChange={set('duration')} data={DURATION} />
          {form.duration === 'repeating' && <Input label="Meses" type="number" min="1" max="36" value={form.months} onChange={set('months')} />}
          <Input label="Usos máximos" type="number" min="1" value={form.maxRedemptions} onChange={set('maxRedemptions')} placeholder="Sin límite" />
          <Input label="Caduca" type="date" value={form.expiresAt} onChange={set('expiresAt')} />
        </div>

        <div className="flex items-center gap-3">
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          <Button type="submit" className="ml-auto" disabled={busy || !form.code || !form.value}>{busy ? 'Creando…' : 'Crear cupón'}</Button>
        </div>
      </form>

      {!list && !error && <p className="text-sm text-muted">Cargando…</p>}

      {list && (list.length === 0 ? <NoData message="Aún no hay cupones" /> : (
        <ul className="flex flex-col gap-2">
          {list.map((coupon) => (
            <li key={coupon.id} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 border border-line bg-surface px-4 py-3 text-sm">
              <span className="font-mono font-semibold tracking-widest">{coupon.code}</span>
              <span>{discount(coupon)}</span>
              <Tag color={coupon.active ? 'accent' : 'outline'}>{coupon.active ? 'Activo' : 'Desactivado'}</Tag>

              <span className="text-xs text-muted tnum">
                {coupon.timesRedeemed}{coupon.maxRedemptions ? `/${coupon.maxRedemptions}` : ''} usos
                {coupon.expiresAt && ` · caduca ${new Date(coupon.expiresAt).toLocaleDateString('es')}`}
              </span>

              {coupon.active && <Button size="sm" color="danger" className="ml-auto" onClick={() => deactivate(coupon.id)}>Desactivar</Button>}
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}

export default CouponsPanel
