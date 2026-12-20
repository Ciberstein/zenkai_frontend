import React from 'react'
import { useSelector } from 'react-redux'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'
import billing from '../../../../../services/billing.services'
import { Panel, Row } from './Panel'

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

const CurrentPlan = ({ subscription, entitlements }) => {
  const tier = entitlements?.tier ?? 'free';
  const name = subscription?.active ? (subscription.planName ?? TIERS[tier]) : TIERS[tier];
  const end = date(subscription?.currentPeriodEnd);

  return (
    <Panel title="Tu plan" description="Lo que tiene activo tu cuenta ahora mismo.">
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

const Plans = ({ catalog, currentTier }) => (
  <Panel title="Planes" description="Mejora tu cuenta cuando quieras; puedes cancelar sin permanencia.">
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

            <button type="button" disabled className="cut-xs mt-auto cursor-not-allowed bg-surface px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-widest text-muted">
              {mine ? 'Plan actual' : 'Próximamente'}
            </button>
          </article>
        )
      })}
    </div>
  </Panel>
)

// ─── SubscriptionSection ──────────────────────────────────────────────────────

export const SubscriptionSection = () => {
  const account = useSelector((state) => state.account);
  const [catalog, setCatalog] = React.useState(null);

  React.useEffect(() => {
    billing.plans().then(setCatalog).catch(() => setCatalog({ data: [] }));
  }, []);

  return (
    <>
      <CurrentPlan subscription={account?.subscription} entitlements={account?.entitlements} />
      {catalog?.data.length > 0 && <Plans catalog={catalog} currentTier={account?.entitlements?.tier ?? 'free'} />}
    </>
  )
}

export default SubscriptionSection
