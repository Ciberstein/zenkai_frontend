import React from 'react'
import plans_service from '../../../../services/plans.services'
import { Button, Input, Tag } from '../../../material'
import NoData from '../../../shared/NoData'
import PageHeader from '../../../shared/PageHeader'

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Centavos <-> texto del campo ("4.99"). Vacio = no ofrecer ese intervalo.
const toField = (cents) => (cents === null || cents === undefined ? '' : (cents / 100).toFixed(2));
const toCents = (text) => (String(text).trim() === '' ? null : Math.round(Number(String(text).replace(',', '.')) * 100));

const valid = (text) => {
  const cents = toCents(text);
  return cents === null || (Number.isFinite(cents) && cents >= 50);
};

// ─── PlanCard ─────────────────────────────────────────────────────────────────

// Un plan: sus dos precios y un boton para guardarlos. Cambiar un importe crea un precio nuevo en
// Stripe y archiva el anterior: quien ya esta suscrito conserva el suyo, los nuevos pagan el nuevo.
const PlanCard = ({ plan, stripe, onSaved }) => {

  const [month, setMonth] = React.useState(toField(plan.monthlyAmount));
  const [year, setYear] = React.useState(toField(plan.yearlyAmount));
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState(null);

  const dirty = toCents(month) !== plan.monthlyAmount || toCents(year) !== plan.yearlyAmount;
  const ok = valid(month) && valid(year);

  const save = async () => {
    setBusy(true);
    setMessage(null);

    try {
      const saved = await plans_service.update(plan.code, { monthlyAmount: toCents(month), yearlyAmount: toCents(year) });
      setMonth(toField(saved.monthlyAmount));
      setYear(toField(saved.yearlyAmount));
      onSaved(saved);
      setMessage({ tone: 'ok', text: 'Precios guardados y actualizados en Stripe.' });
    } catch (err) {
      setMessage({ tone: 'error', text: err.response?.data?.message ?? 'No se pudieron guardar los precios.' });
    } finally {
      setBusy(false);
    }
  };

  const currency = plan.currency.toUpperCase();

  return (
    <article className="flex flex-col gap-4 border border-line bg-surface p-5">
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl">{plan.name}</h2>
        <Tag color="outline">{currency}</Tag>
        {plan.monthlyAmount === null && plan.yearlyAmount === null && <Tag color="outline">Sin precio · no se vende</Tag>}
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={`Mensual (${currency})`} type="number" min="0.5" step="0.01" value={month} onChange={(e) => setMonth(e.target.value)} placeholder="Sin precio" />
        <Input label={`Anual (${currency})`} type="number" min="0.5" step="0.01" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Sin precio" />
      </div>

      <footer className="flex flex-wrap items-center gap-3">
        {message && (
          <p role={message.tone === 'error' ? 'alert' : 'status'} className={message.tone === 'error' ? 'text-xs text-red-400' : 'text-xs text-muted'}>
            {message.text}
          </p>
        )}

        <Button className="ml-auto" onClick={save} disabled={!stripe || busy || !dirty || !ok}>
          {busy ? 'Guardando…' : 'Guardar precios'}
        </Button>
      </footer>
    </article>
  )
}

// ─── PlansPage ────────────────────────────────────────────────────────────────

export const PlansPage = () => {

  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    plans_service.list().then(setData).catch(() => setFailed(true));
  }, []);

  const replace = (saved) =>
    setData((prev) => ({ ...prev, data: prev.data.map((plan) => (plan.code === saved.code ? saved : plan)) }));

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <PageHeader
        eyebrow="Suscripciones"
        title="Planes y precios"
        description="Los cambios se aplican en Stripe al guardar. Quien ya está suscrito conserva su precio actual; los nuevos pagan el nuevo. Deja un campo vacío para dejar de ofrecer ese intervalo."
      />

      {failed && <NoData message="No se pudieron cargar los planes." />}
      {!data && !failed && <p className="text-sm text-muted">Cargando…</p>}

      {data && !data.stripe && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
          Stripe no está configurado en el servidor (falta STRIPE_SECRET_KEY): no se pueden editar los precios.
        </p>
      )}

      {data?.data.map((plan) => (
        <PlanCard key={plan.code} plan={plan} stripe={data.stripe} onSaved={replace} />
      ))}
    </div>
  )
}
