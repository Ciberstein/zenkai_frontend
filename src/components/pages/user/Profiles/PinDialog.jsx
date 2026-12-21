import React from 'react'
import { Dialog } from '../../../material'
import Icon from '../../../shared/Icon'
import profiles from '../../../../services/profiles.services'

// ─── PinDialog ────────────────────────────────────────────────────────────────

// Pide un PIN de 4 digitos y lo entrega a `onSubmit` en cuanto esta completo. `onSubmit` lanza si el
// PIN no vale: el error se muestra aqui y se vuelve a pedir. Si no lanza, quien lo abrio cierra o
// recarga.
const PinDialog = ({ title = 'Introduce el PIN', hint = null, onSubmit, onClose }) => {

  const [pin, setPin] = React.useState('');
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const input = React.useRef(null);

  const submit = async (value) => {
    setBusy(true);
    setError(null);

    try {
      await onSubmit(value);
    } catch (err) {
      setError(profiles.describe(err).message);
      setPin('');
      setBusy(false);
      requestAnimationFrame(() => input.current?.focus());
    }
  };

  const change = (event) => {
    const value = event.target.value.replace(/\D/g, '').slice(0, 4);

    setPin(value);
    if (value.length === 4) submit(value);
  };

  return (
    <Dialog open onClose={() => !busy && onClose()} title={title} size="sm">
      <div className="flex flex-col items-center gap-4">
        <span className="cut-sm grid size-12 place-items-center bg-surface-2 text-muted">
          <Icon name="lock" className="size-6" />
        </span>

        {hint && <p className="text-center text-sm text-muted">{hint}</p>}

        <input
          ref={input}
          autoFocus
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label="PIN de 4 dígitos"
          maxLength={4}
          value={pin}
          disabled={busy}
          onChange={change}
          placeholder="••••"
          className="w-44 border border-line bg-bg px-4 py-3 text-center font-mono text-3xl tracking-[0.5em] text-fg placeholder:text-muted/50 focus:border-accent focus-visible:outline-none disabled:opacity-50"
        />

        <p role="alert" className="min-h-4 text-center text-xs text-red-400">{error}</p>
      </div>
    </Dialog>
  )
}

export default PinDialog
