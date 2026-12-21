import React from 'react'
import clsx from 'clsx'
import Icon from '../../../../../shared/Icon'
import { Button } from '../../../../../material'
import { TIERS, STATUS, date, benefits, period } from './subscription.util'

// ─── Aviso ────────────────────────────────────────────────────────────────────

const Notice = ({ tone, title, children, action }) => (
  <div className={clsx('flex flex-wrap items-center gap-x-4 gap-y-2 border-l-2 px-4 py-3 text-sm', tone === 'warn' ? 'border-red-400 bg-red-500/10' : 'border-data bg-data/10')}>
    <div className="flex min-w-0 flex-1 basis-60 flex-col gap-0.5">
      <p className="font-semibold">{title}</p>
      <p className="text-[13px] text-muted">{children}</p>
    </div>
    {action}
  </div>
)

// ─── PlanHero ─────────────────────────────────────────────────────────────────

// Cabecera de la seccion: el plan que tienes, su estado, cuanto queda del periodo y lo que incluye.
// Un aviso arriba cuando algo requiere atencion (cobro fallido o cancelacion pendiente).
const PlanHero = ({ subscription, entitlements, onPortal, onCancel, onResume, onPlans, busy }) => {

  const tier = entitlements?.tier ?? 'free';
  const paid = tier !== 'free';
  const name = subscription?.active ? (subscription.planName ?? TIERS[tier]) : TIERS[tier];
  const progress = period(subscription);
  const stripe = subscription?.source === 'stripe';
  const pastDue = subscription?.status === 'past_due';
  const ending = subscription?.cancelAtPeriodEnd;

  return (
    <section className="flex flex-col gap-4">
      {pastDue && (
        <Notice tone="warn" title="No hemos podido cobrar tu suscripción" action={stripe && <Button size="sm" onClick={onPortal} disabled={busy}>Actualizar tarjeta</Button>}>
          Mantienes tus ventajas unos días mientras reintentamos el cobro. Actualiza tu método de pago para no perderlas.
        </Notice>
      )}

      {ending && !pastDue && (
        <Notice tone="info" title="Tu suscripción no se renovará" action={stripe && <Button size="sm" onClick={onResume} disabled={busy}>Reanudar</Button>}>
          Conservas las ventajas hasta el {date(subscription.currentPeriodEnd)}. Después tu cuenta vuelve al plan gratuito.
        </Notice>
      )}

      <div className="cut-lg cut-ring relative overflow-hidden bg-surface [--ring-color:var(--line)]">
        <div aria-hidden="true" className={clsx('pointer-events-none absolute inset-0 bg-linear-to-br via-transparent to-transparent', paid ? 'from-accent/20' : 'from-fg/5')} />

        <div className="relative flex flex-col gap-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
            <div className="flex min-w-0 flex-col gap-3">
              <p className="eyebrow">Tu plan</p>
              <h2 className="font-display-tight text-[clamp(2.25rem,6vw,3.75rem)] font-bold uppercase leading-none">{name}</h2>

              <div className="flex flex-wrap items-center gap-2">
                <span className={clsx('cut-xs inline-flex items-center gap-2 px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-widest', paid ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted')}>
                  <span aria-hidden="true" className={clsx('size-1.5 rounded-full', pastDue ? 'bg-red-500' : paid ? 'bg-accent-fg' : 'bg-muted')} />
                  {subscription ? (STATUS[subscription.status] ?? subscription.status) : 'Plan gratuito'}
                </span>

                {subscription?.source === 'manual' && <span className="text-xs text-muted">Concedido por el equipo de ZENKAI</span>}
              </div>
            </div>

            {progress && (
              <div className="flex w-full min-w-48 flex-col gap-2 sm:w-64">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{ending || !stripe ? 'Termina el' : 'Se renueva el'}</p>
                <p className="font-display text-xl font-bold">{date(subscription.currentPeriodEnd)}</p>

                <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progress * 100)} aria-label="Periodo transcurrido" className="h-1.5 w-full bg-surface-2">
                  <div className="h-full bg-accent" style={{ width: `${progress.progress * 100}%` }} />
                </div>

                <p className="text-xs text-muted tnum">{progress.days === 1 ? 'Queda 1 día' : `Quedan ${progress.days} días`}</p>
              </div>
            )}
          </div>

          {entitlements && (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {benefits(entitlements).map((item) => (
                <li key={item.label} className={clsx('cut-xs flex items-center gap-3 p-3', item.on ? 'bg-surface-2' : 'bg-surface-2/40')}>
                  <span className={clsx('grid size-9 shrink-0 place-items-center', item.on ? 'bg-accent text-accent-fg' : 'bg-bg text-muted')}>
                    <Icon name={item.on ? item.icon : 'lock'} className="size-4.5" />
                  </span>

                  <span className="flex min-w-0 flex-col">
                    <span className={clsx('text-[13px] font-semibold leading-tight', !item.on && 'text-muted')}>{item.label}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{item.on ? 'Incluido' : item.note ?? 'No incluido'}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {(stripe || !paid) && (
            <div className="flex flex-wrap gap-3 border-t border-line pt-5">
              {!paid && <Button onClick={onPlans}>Ver planes</Button>}

              {stripe && (
                <>
                  <Button color="soft" onClick={onPortal} disabled={busy}>Cambiar plan o tarjeta</Button>
                  {!ending && <Button color="ghost" onClick={onCancel} disabled={busy}>Cancelar suscripción</Button>}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default PlanHero
