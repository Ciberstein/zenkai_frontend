import React from 'react'
import clsx from 'clsx'
import Icon from '../../../../../shared/Icon'
import { Button } from '../../../../../material'
import { benefits, money, saving } from './subscription.util'

// ─── Intervalo ────────────────────────────────────────────────────────────────

const Interval = ({ value, onChange, best }) => (
  <div role="group" aria-label="Periodo de facturación" className="cut-xs inline-flex gap-1 bg-surface-2 p-1">
    {[['month', 'Mensual'], ['year', 'Anual']].map(([key, label]) => (
      <button
        key={key}
        type="button"
        onClick={() => onChange(key)}
        aria-pressed={value === key}
        className={clsx('cut-xs flex cursor-pointer items-center gap-2 px-4 py-2 font-display text-xs font-semibold uppercase tracking-widest transition-colors', value === key ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg')}
      >
        {label}
        {key === 'year' && best > 0 && <span className={clsx('px-1.5 py-0.5 font-mono text-[10px]', value === key ? 'bg-accent-fg/15' : 'bg-accent/15 text-accent-text')}>-{best}%</span>}
      </button>
    ))}
  </div>
)

// ─── Tarjeta ──────────────────────────────────────────────────────────────────

const Card = ({ name, tag = null, price = null, note = null, entitlements, current, featured, action }) => (
  <article className={clsx('cut-md relative flex flex-col gap-5 p-6', featured ? 'bg-surface-2 ring-1 ring-accent' : 'bg-surface-2/60 ring-1 ring-line')}>
    <header className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-bold uppercase tracking-widest">{name}</h3>
        {(current || tag) && (
          <span className={clsx('px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider', current ? 'bg-fg text-bg' : 'bg-accent text-accent-fg')}>
            {current ? 'Tu plan' : tag}
          </span>
        )}
      </div>

      <p className="flex items-baseline gap-1.5">
        <span className="font-display-tight text-4xl font-bold tnum">{price ?? 'Gratis'}</span>
        {price && <span className="text-sm text-muted">/ mes</span>}
      </p>

      <p className="min-h-4 text-xs text-muted">{note}</p>
    </header>

    <ul className="flex flex-col gap-2.5 border-t border-line pt-5">
      {benefits(entitlements).map((item) => (
        <li key={item.label} className={clsx('flex items-center gap-2.5 text-[13px]', !item.on && 'text-muted/50')}>
          <Icon name={item.on ? 'check' : 'x'} className={clsx('size-4 shrink-0', item.on && 'text-accent')} />
          <span className={clsx(!item.on && 'line-through')}>{item.label}</span>
        </li>
      ))}
    </ul>

    <div className="mt-auto pt-2">{action}</div>
  </article>
)

// ─── PlanCards ────────────────────────────────────────────────────────────────

// Comparador: la cuenta gratuita y cada plan de pago lado a lado, con el precio segun el periodo.
// Quien ya paga por Stripe cambia de plan desde el portal (contratar otra vez daria dos cobros).
const PlanCards = ({ catalog, currentTier, interval, setInterval, onChoose, onSwitch, subscribed, busy }) => {

  const best = Math.max(0, ...catalog.data.map(saving));

  return (
    <section id="planes" className="flex scroll-mt-28 flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[15px] font-bold uppercase tracking-widest">Planes</h2>
          <p className="text-sm text-muted">Mejora cuando quieras y cancela sin permanencia.</p>
        </div>

        <Interval value={interval} onChange={setInterval} best={best} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card name="Gratis" entitlements={catalog.free} current={currentTier === 'free'} action={<Button color="soft" className="w-full" disabled>{currentTier === 'free' ? 'Plan actual' : 'Incluido'}</Button>} />

        {catalog.data.map((plan, index) => {
          const total = interval === 'year' ? plan.yearlyAmount : plan.monthlyAmount;
          const mine = plan.entitlements.tier === currentTier;
          const per = interval === 'year' && total !== null ? total / 12 : total;

          return (
            <Card
              key={plan.code}
              name={plan.name}
              tag={index === 0 ? 'Recomendado' : null}
              featured={index === 0 || mine}
              current={mine}
              entitlements={plan.entitlements}
              price={per === null ? '—' : money(per, plan.currency, per % 100 === 0 ? 0 : 2)}
              note={total === null ? 'No disponible en este periodo' : interval === 'year' ? `${money(total, plan.currency)} al año${saving(plan) ? ` · ahorras ${saving(plan)}%` : ''}` : 'Facturado cada mes'}
              action={(
                <Button
                  color={mine ? 'soft' : 'accent'}
                  className="w-full"
                  disabled={mine || busy || total === null}
                  onClick={() => (subscribed ? onSwitch() : onChoose(plan.code))}
                >
                  {mine ? 'Plan actual' : subscribed ? 'Cambiar de plan' : 'Elegir plan'}
                </Button>
              )}
            />
          )
        })}
      </div>
    </section>
  )
}

export default PlanCards
