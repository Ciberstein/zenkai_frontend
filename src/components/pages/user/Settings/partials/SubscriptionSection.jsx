import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { accountThunk } from '../../../../../store/slices/account.slice'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'
import billing from '../../../../../services/billing.services'
import { Button, Dialog } from '../../../../material'
import { Panel, Row, Status } from './Panel'

// ─── Utilidades ───────────────────────────────────────────────────────────────

const TIERS = {
  free: 'Gratis',
  premium: 'Premium',
  premium_plus: 'Premium +18',
};

const STATUS = {
  active: 'Activa',
  trialing: 'En prueba',
  past_due: 'Pago pendiente',
  canceled: 'Cancelada',
  expired: 'Caducada',
};

const date = (value) => (value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : null);

// Los importes viajan en la unidad menor de la moneda (centavos).
const money = (amount, currency) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: String(currency ?? 'usd').toUpperCase() }).format(amount / 100);

// Lo que da un plan, en el orden en que se enseña. `entitlements` viene del backend.
const benefits = (entitlements) => [
  { label: entitlements.maxHeight ? `Calidad hasta ${entitlements.maxHeight}p` : 'Máxima resolución disponible', on: true },
  { label: 'Sin anuncios', on: !entitlements.ads },
  { label: 'Mejora con IA', on: entitlements.ai },
  { label: 'Contenido +18', on: entitlements.adult },
];

const Benefits = ({ entitlements }) => (
  <ul className="flex flex-col gap-2">
    {benefits(entitlements).map((item) => (
      <li key={item.label} className={clsx('flex items-center gap-2.5 text-[13px]', item.on ? 'text-fg' : 'text-muted/60 line-through')}>
        <Icon name={item.on ? 'check' : 'x'} className={clsx('size-4 shrink-0', item.on && 'text-accent')} />
        {item.label}
      </li>
    ))}
  </ul>
)

// ─── Plan actual ──────────────────────────────────────────────────────────────

const CurrentPlan = ({ subscription, entitlements, onPortal, onCancel, onResume, busy }) => {
  const tier = entitlements?.tier ?? 'free';
  const name = subscription?.active ? (subscription.planName ?? TIERS[tier]) : TIERS[tier];
  const end = date(subscription?.currentPeriodEnd);

  return (
    <Panel
      title="Tu plan"
      description="Lo que tiene activo tu cuenta ahora mismo."
      footer={subscription?.source === 'stripe' && (
        <>
          {subscription.cancelAtPeriodEnd
            ? <Button size="sm" color="accent" onClick={onResume} disabled={busy}>Reanudar suscripción</Button>
            : <Button size="sm" color="danger" onClick={onCancel} disabled={busy}>Cancelar suscripción</Button>}
          <Button size="sm" color="soft" onClick={onPortal} disabled={busy}>Cambiar plan o tarjeta</Button>
        </>
      )}
    >
      <Row label={name} description={subscription?.source === 'manual' ? 'Plan concedido por el equipo de ZENKAI.' : null}>
        <span className="cut-xs inline-flex items-center gap-2 bg-surface-2 px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-widest">
          <Icon name="star" className="size-3.5 text-accent" />
          {subscription ? (STATUS[subscription.status] ?? subscription.status) : 'Gratis'}
        </span>
      </Row>

      {subscription && end && (
        <Row
          label={subscription.cancelAtPeriodEnd ? 'Termina el' : 'Se renueva el'}
          description={subscription.cancelAtPeriodEnd ? 'No se renovará: conservas las ventajas hasta esa fecha.' : null}
        >
          <p className="text-sm font-semibold">{end}</p>
        </Row>
      )}

      {entitlements && (
        <Row label="Incluye">
          <Benefits entitlements={entitlements} />
        </Row>
      )}
    </Panel>
  )
}

// ─── Planes disponibles ───────────────────────────────────────────────────────

const Plans = ({ catalog, currentTier, interval, setInterval, onChoose, busy }) => (
  <Panel title="Planes" description="Mejora tu cuenta cuando quieras; puedes cancelar sin permanencia.">
    <div className="flex gap-1 self-start">
      {[['month', 'Mensual'], ['year', 'Anual']].map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => setInterval(value)}
          aria-pressed={interval === value}
          className={clsx('cut-xs cursor-pointer px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-widest transition-colors', interval === value ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted hover:text-fg')}
        >
          {label}
        </button>
      ))}
    </div>

    <div className="grid gap-4 sm:grid-cols-2">
      {catalog.data.map((plan) => {
        const mine = plan.entitlements.tier === currentTier;

        return (
          <article key={plan.code} className={clsx('cut-sm flex flex-col gap-4 bg-surface-2 p-5', mine && 'ring-1 ring-accent')}>
            <header className="flex flex-col gap-1">
              <h3 className="font-display text-sm font-bold uppercase tracking-widest">{plan.name}</h3>

              <p className="text-sm text-muted">
                {plan.monthlyAmount !== null && <span><b className="text-fg">{money(plan.monthlyAmount, plan.currency)}</b> / mes</span>}
                {plan.monthlyAmount !== null && plan.yearlyAmount !== null && ' · '}
                {plan.yearlyAmount !== null && <span><b className="text-fg">{money(plan.yearlyAmount, plan.currency)}</b> / año</span>}
              </p>
            </header>

            <Benefits entitlements={plan.entitlements} />

            <Button
              color={mine ? 'soft' : 'accent'}
              className="mt-auto"
              disabled={mine || busy || (interval === 'year' ? plan.yearlyAmount : plan.monthlyAmount) === null}
              onClick={() => onChoose(plan.code)}
            >
              {mine ? 'Plan actual' : 'Elegir plan'}
            </Button>
          </article>
        )
      })}
    </div>
  </Panel>
)

// ─── Facturacion ──────────────────────────────────────────────────────────────

const INVOICE = { paid: 'Pagada', open: 'Pendiente', uncollectible: 'Impagada', void: 'Anulada' };

const BRAND = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', diners: 'Diners', jcb: 'JCB', unionpay: 'UnionPay' };

// Tarjeta con la que se cobra y facturas anteriores, para quien paga por Stripe.
const Billing = ({ data }) => (
  <Panel title="Facturación" description="Con qué se cobra tu suscripción y tus facturas.">
    <Row label="Método de pago">
      <p className="text-sm font-semibold">
        {data.paymentMethod
          ? `${BRAND[data.paymentMethod.brand] ?? data.paymentMethod.brand} ···· ${data.paymentMethod.last4} · ${String(data.paymentMethod.expMonth).padStart(2, '0')}/${String(data.paymentMethod.expYear).slice(-2)}`
          : 'Sin tarjeta guardada'}
      </p>
    </Row>

    {data.invoices.length === 0
      ? <Row label="Facturas"><p className="text-sm text-muted">Aún no hay facturas.</p></Row>
      : (
        <ul className="flex flex-col divide-y divide-line">
          {data.invoices.map((invoice) => (
            <li key={invoice.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
              <span className="min-w-28 text-sm font-semibold">{date(invoice.date)}</span>
              <span className="text-sm tabular-nums">{money(invoice.amount, invoice.currency)}</span>
              <span className="text-xs text-muted">{INVOICE[invoice.status] ?? invoice.status}</span>

              <span className="ml-auto flex gap-3 text-xs">
                {invoice.url && <a href={invoice.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-text hover:underline">Ver</a>}
                {invoice.pdf && <a href={invoice.pdf} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-text hover:underline">PDF</a>}
              </span>
            </li>
          ))}
        </ul>
      )}
  </Panel>
)

// ─── SubscriptionSection ──────────────────────────────────────────────────────

export const SubscriptionSection = () => {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const account = useSelector((state) => state.account);
  const [catalog, setCatalog] = React.useState(null);
  const [interval, setInterval] = React.useState('month');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [overview, setOverview] = React.useState(null);
  const [confirm, setConfirm] = React.useState(false);

  const paid = params.get('pago');

  React.useEffect(() => {
    billing.plans().then(setCatalog).catch(() => setCatalog({ data: [] }));
  }, []);

  // Al volver de Checkout el plan lo activa el webhook de Stripe, que puede tardar unos segundos:
  // se vuelve a pedir la cuenta un par de veces hasta que aparezca.
  React.useEffect(() => {
    if (paid !== 'ok') return;

    const timers = [2000, 6000, 15000].map((delay) => setTimeout(() => dispatch(accountThunk()), delay));
    return () => timers.forEach(clearTimeout);
  }, [paid, dispatch]);

  const stripePlan = account?.subscription?.source === 'stripe';

  React.useEffect(() => {
    if (!stripePlan) return;
    billing.overview().then(setOverview).catch(() => setOverview(null));
  }, [stripePlan]);

  // Cancelar / reanudar: se queda en la pagina y se refresca la cuenta.
  const change = async (request) => {
    setBusy(true);
    setError(null);

    try {
      await request();
      await dispatch(accountThunk());
      setConfirm(false);
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo cambiar la suscripción, inténtalo de nuevo');
    } finally {
      setBusy(false);
    }
  };

  const go = async (request) => {
    setBusy(true);
    setError(null);

    try {
      window.location.assign((await request()).url);
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo abrir el pago, inténtalo de nuevo');
      setBusy(false);
    }
  };

  return (
    <>
      {paid === 'ok' && <Status tone="ok">Pago recibido. En unos segundos verás tu plan activo.</Status>}
      {paid === 'cancelado' && <Status>Has cancelado el pago, no se ha cobrado nada.</Status>}
      {error && <Status tone="error">{error}</Status>}

      <CurrentPlan subscription={account?.subscription} entitlements={account?.entitlements} onPortal={() => go(billing.portal)} onCancel={() => setConfirm(true)} onResume={() => change(billing.resume)} busy={busy} />

      {stripePlan && overview && <Billing data={overview} />}

      {catalog?.data.length > 0 && (
        <Plans
          catalog={catalog}
          currentTier={account?.entitlements?.tier ?? 'free'}
          interval={interval}
          setInterval={setInterval}
          onChoose={(code) => go(() => billing.checkout(code, interval))}
          busy={busy}
        />
      )}

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="¿Cancelar la suscripción?"
        actions={(
          <>
            <Button color="soft" onClick={() => setConfirm(false)} disabled={busy}>Mantenerla</Button>
            <Button color="danger" onClick={() => change(billing.cancel)} disabled={busy}>Cancelar suscripción</Button>
          </>
        )}
      >
        <p className="text-sm text-muted">
          No se te volverá a cobrar. Conservas las ventajas hasta {date(account?.subscription?.currentPeriodEnd) ?? 'el final del periodo pagado'} y puedes reanudarla antes de esa fecha.
        </p>
      </Dialog>
    </>
  )
}

export default SubscriptionSection
