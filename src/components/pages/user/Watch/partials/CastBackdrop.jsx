import React from 'react'
import Icon from '../../../../shared/Icon'

// ─── CastBackdrop ─────────────────────────────────────────────────────────────

// Lo que ocupa el lugar del video mientras suena en la TV (Google Cast): la miniatura difuminada, el
// nombre de la TV y los avisos. Los controles de siempre van encima y manejan la TV.
const CastBackdrop = ({ device, image = null, error = null }) => (
  <div aria-hidden={error ? undefined : 'true'} className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-black px-6 text-center text-white">
    {image && <img src={image} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-25 blur-2xl" />}
    <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--accent)_14%,transparent),transparent_65%)]" />

    <div className="relative flex flex-col items-center gap-4">
      <span className="cut grid size-16 place-items-center bg-accent text-accent-fg">
        <Icon name="cast" className="size-8" />
      </span>

      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Transmitiendo a</p>
        <p className="font-display-tight text-3xl font-bold">{device ?? 'tu TV'}</p>
      </div>

      {error && <p role="alert" className="max-w-md text-sm font-medium text-red-400">{error}</p>}
    </div>
  </div>
)

export default CastBackdrop
