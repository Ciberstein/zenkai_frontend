import clsx from 'clsx';

// ─── Switch ───────────────────────────────────────────────────────────────────

export const Switch = ({ checked = false, onChange = () => {}, label = null, className = '' }) => (
  <label className={clsx('inline-flex cursor-pointer items-center gap-2.5', className)}>
    <input
      type="checkbox"
      role="switch"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="peer sr-only"
    />

    {/* Apagado: pista hundida y boton gris a la izquierda. Encendido: pista de acento,
        boton oscuro con una marca a la derecha. Asi se distingue por forma y por color. */}
    <span
      aria-hidden="true"
      className={clsx(
        'relative h-6 w-11 shrink-0 border transition-colors duration-200',
        'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
        checked ? 'border-accent bg-accent' : 'border-line bg-bg',
      )}
    >
      <span
        className={clsx(
          'absolute top-0.75 grid size-4 place-items-center shadow-sm transition-[left,background-color] duration-200 ease-out',
          checked ? 'left-5.5 bg-accent-fg text-accent' : 'left-0.75 bg-muted',
        )}
      >
        {checked && (
          <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
    </span>

    {label && <span className="text-sm select-none">{label}</span>}
  </label>
);

export default Switch;
