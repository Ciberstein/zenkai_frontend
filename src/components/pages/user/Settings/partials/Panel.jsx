import React from 'react'
import clsx from 'clsx'

// ─── Panel ────────────────────────────────────────────────────────────────────

// Bloque de una seccion de ajustes: cabecera (titulo y una linea que explica para
// que sirve), cuerpo y, si hace falta, una barra inferior con las acciones y el
// estado del guardado. Todas las pantallas de ajustes se arman con esto para
// compartir ritmo, bordes y tipografia.
export const Panel = ({ title, description = null, footer = null, className = '', children }) => (
  <section className={clsx('cut-lg cut-ring relative bg-surface [--ring-color:var(--line)]', className)}>
    <header className="flex flex-col gap-1 px-5 pb-1 pt-5 sm:px-6 sm:pt-6">
      <h2 className="font-display text-[15px] font-bold uppercase tracking-widest">{title}</h2>
      {description && <p className="max-w-xl text-sm text-muted">{description}</p>}
    </header>

    <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">{children}</div>

    {footer && (
      <footer className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3 border-t border-line bg-surface-2/50 px-5 py-3.5 sm:px-6">
        {footer}
      </footer>
    )}
  </section>
)

// ─── Row ──────────────────────────────────────────────────────────────────────

// Un ajuste: lo que es y por que, a la izquierda; el control, a la derecha.
// En movil el control baja debajo del texto.
export const Row = ({ label, description = null, children }) => (
  <div className="flex flex-col gap-3 border-t border-line pt-5 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-sm font-semibold">{label}</p>
      {description && <p className="max-w-md text-[13px] leading-relaxed text-muted">{description}</p>}
    </div>

    <div className="shrink-0">{children}</div>
  </div>
)

// ─── Status ───────────────────────────────────────────────────────────────────

// Mensaje corto junto al boton de guardar: confirma, avisa de cambios sin guardar o de un fallo.
export const Status = ({ tone = 'muted', children }) => (
  <p
    role={tone === 'error' ? 'alert' : 'status'}
    className={clsx(
      'mr-auto inline-flex items-center gap-2 text-xs',
      tone === 'error' && 'text-red-400',
      tone === 'ok' && 'text-fg',
      (tone === 'muted' || tone === 'dirty') && 'text-muted',
    )}
  >
    {tone === 'ok' && <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />}
    {tone === 'dirty' && <span aria-hidden="true" className="size-1.5 rounded-full bg-data" />}
    {children}
  </p>
)

export default Panel
