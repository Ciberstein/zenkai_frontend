import React from 'react'
import clsx from 'clsx'
import { date, money } from './subscription.util'

const INVOICE = {
  paid: ['Pagada', 'text-fg'],
  open: ['Pendiente', 'text-data'],
  uncollectible: ['Impagada', 'text-red-400'],
  void: ['Anulada', 'text-muted'],
};

const BRAND = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', diners: 'Diners', jcb: 'JCB', unionpay: 'UnionPay' };

// Tarjeta con la que se cobra y facturas anteriores, para quien paga por Stripe.
const BillingPanel = ({ data, onPortal, busy }) => {
  const card = data.paymentMethod;

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[15px] font-bold uppercase tracking-widest">Facturación</h2>
        <p className="text-sm text-muted">Con qué se cobra tu suscripción y tus facturas.</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="cut-md flex aspect-[1.6] flex-col justify-between bg-linear-to-br from-surface-2 to-surface p-5 ring-1 ring-line">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Método de pago</p>

          {card ? (
            <>
              <p className="font-mono text-lg tracking-[0.25em] tnum">···· {card.last4}</p>
              <div className="flex items-end justify-between text-xs">
                <span className="font-display font-bold uppercase tracking-widest">{BRAND[card.brand] ?? card.brand}</span>
                <span className="font-mono text-muted tnum">{String(card.expMonth).padStart(2, '0')}/{String(card.expYear).slice(-2)}</span>
              </div>
            </>
          ) : <p className="text-sm text-muted">Sin tarjeta guardada</p>}

          <button type="button" onClick={onPortal} disabled={busy} className="mt-3 cursor-pointer self-start text-xs font-medium text-accent-text hover:underline disabled:opacity-50">Cambiar tarjeta</button>
        </div>

        <div className="cut-md min-w-0 bg-surface-2/40 ring-1 ring-line">
          <p className="border-b border-line px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Facturas</p>

          {data.invoices.length === 0
            ? <p className="px-5 py-6 text-sm text-muted">Aún no hay facturas.</p>
            : (
              <ul className="divide-y divide-line">
                {data.invoices.map((invoice) => {
                  const [label, tone] = INVOICE[invoice.status] ?? [invoice.status, 'text-muted'];

                  return (
                    <li key={invoice.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3 text-sm">
                      <span className="w-32 font-semibold">{date(invoice.date, 'short')}</span>
                      <span className="tnum">{money(invoice.amount, invoice.currency)}</span>
                      <span className={clsx('text-xs', tone)}>{label}</span>

                      <span className="ml-auto flex gap-4 text-xs font-medium">
                        {invoice.url && <a href={invoice.url} target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline">Ver</a>}
                        {invoice.pdf && <a href={invoice.pdf} target="_blank" rel="noopener noreferrer" className="text-accent-text hover:underline">PDF</a>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
        </div>
      </div>
    </section>
  )
}

export default BillingPanel
