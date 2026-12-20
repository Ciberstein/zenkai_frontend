import React from 'react'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'

const ICONS = { desktop: 'monitor', mobile: 'smartphone', tablet: 'tablet' };
// ─── DeviceRow ────────────────────────────────────────────────────────────────

// Una fila: icono del tipo de dispositivo, «Navegador en Sistema», una linea de detalle y la accion.
export const DeviceRow = ({ item, detail, children }) => (
  <li className="flex items-center gap-4 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
    <span className={clsx('cut-sm grid size-11 shrink-0 place-items-center', item.current ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted')}>
      <Icon name={ICONS[item.deviceType] ?? 'monitor'} className="size-5" />
    </span>

    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
        {item.browser} en {item.os}
        {item.current && (
          <span className="cut-xs bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-accent-text">Este dispositivo</span>
        )}
      </p>
      <p className="truncate text-xs text-muted">{detail}</p>
    </div>

    {children}
  </li>
)

export const ListSkeleton = () => (
  <div className="flex flex-col gap-3" aria-hidden="true">
    {[0, 1].map((key) => <div key={key} className="h-11 animate-pulse bg-surface-2" />)}
  </div>
)
