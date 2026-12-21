import React from 'react'
import clsx from 'clsx'
import Icon from './Icon'

// ─── Pager ────────────────────────────────────────────────────────────────────

// Los numeros que se ven: la primera, la ultima y una ventana alrededor de la actual; el resto, "…".
// En una serie de 300 paginas no salen 300 botones.
const visible = (page, pages, around) => {
  const keep = new Set([1, pages]);
  for (let i = page - around; i <= page + around; i++) if (i >= 1 && i <= pages) keep.add(i);

  const list = [];
  [...keep].sort((a, b) => a - b).forEach((number, index, all) => {
    if (index && number - all[index - 1] > 1) list.push(`gap-${number}`);
    list.push(number);
  });

  return list;
};

const Step = ({ children, label, ...props }) => (
  <button
    type="button"
    aria-label={label}
    className="cut-xs grid h-10 min-w-10 cursor-pointer place-items-center bg-surface px-2 font-mono text-sm text-muted ring-1 ring-inset ring-line transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-35"
    {...props}
  >
    {children}
  </button>
);

// Paginacion por paginas (la pide al servidor quien la usa). Oculta si solo hay una.
// `onChange(numero)`; `around` = cuantas paginas a cada lado de la actual; `anchor` = ref a la que subir
// al cambiar de pagina (el inicio de la lista, no el de toda la pagina).
const Pager = ({ page = 1, pages = 1, onChange, around = 1, anchor = null, className = '' }) => {

  if (pages <= 1) return null;

  const go = (next) => {
    onChange(next);
    anchor?.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <nav aria-label="Paginación" className={clsx('flex flex-wrap items-center justify-center gap-1.5', className)}>
      <Step label="Página anterior" disabled={page <= 1} onClick={() => go(page - 1)}>
        <Icon name="chevron-left" className="size-4" />
      </Step>

      {visible(page, pages, around).map((item) => typeof item === 'string' ? (
        <span key={item} aria-hidden="true" className="px-1 font-mono text-sm text-muted">…</span>
      ) : (
        <button
          key={item}
          type="button"
          aria-label={`Página ${item}`}
          aria-current={item === page ? 'page' : undefined}
          onClick={() => item !== page && go(item)}
          className={clsx(
            'cut-xs grid h-10 min-w-10 cursor-pointer place-items-center px-2 font-mono text-sm tnum transition-colors',
            item === page ? 'bg-accent font-bold text-accent-fg' : 'bg-surface text-muted ring-1 ring-inset ring-line hover:text-fg',
          )}
        >
          {item}
        </button>
      ))}

      <Step label="Página siguiente" disabled={page >= pages} onClick={() => go(page + 1)}>
        <Icon name="chevron-right" className="size-4" />
      </Step>
    </nav>
  )
}

export default Pager
