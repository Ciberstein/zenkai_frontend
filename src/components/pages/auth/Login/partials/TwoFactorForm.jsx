import React from 'react'
import { Button } from '../../../../material'
import Icon from '../../../../shared/Icon'
import auth_service from '../../../../../services/auth.services'
import { spanish } from '../../../../../utils/auth.util'
import { takeReturn } from '../../../../../utils/returnTo'

// Segundo paso del login con doble factor: el codigo de 6 digitos de la app autenticadora o, si no
// se tiene el telefono a mano, un codigo de respaldo. Con la casilla, este navegador queda de confianza
// y no vuelve a pedirlo (30 dias).
const TwoFactorForm = ({ challenge, onBack }) => {

  const input = React.useRef(null);

  const [code, setCode] = React.useState('');
  const [trust, setTrust] = React.useState(false);
  const [backup, setBackup] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => { input.current?.focus() }, [backup]);

  const submit = async (value = code) => {
    setLoading(true);
    setError(null);

    try {
      await auth_service.loginTwoFactor({ challenge, code: value.trim(), trustDevice: trust });
      // Recarga completa, como el login: el contexto de sesion se resuelve al montar.
      window.location.assign(takeReturn() ?? '/');
    } catch (err) {
      setError(spanish(err.response?.data?.message, 'No se pudo verificar el código'));
      setCode('');
      setLoading(false);
      input.current?.focus();
    }
  };

  const onChange = (event) => {
    setError(null);

    if (backup) return setCode(event.target.value.toLowerCase().replace(/[^0-9a-f-]/g, '').slice(0, 11));

    const value = event.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);

    // Con el sexto digito se envia solo.
    if (value.length === 6) submit(value);
  };

  const ready = backup ? code.length >= 10 : code.length === 6;

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) submit(); }} className="flex flex-col gap-5">
      <div className="flex items-start gap-3 border border-line bg-surface px-4 py-3 text-sm text-muted">
        <Icon name="shield" className="mt-0.5 size-5 shrink-0 text-accent-text" />
        <p>
          {backup
            ? 'Escribe uno de tus códigos de respaldo. Cada uno sirve una sola vez.'
            : 'Abre tu app autenticadora e ingresa el código de 6 dígitos de ZENKAI.'}
        </p>
      </div>

      {error && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{error}</p>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{backup ? 'Código de respaldo' : 'Código de verificación'}</span>
        <input
          ref={input}
          value={code}
          onChange={onChange}
          disabled={loading}
          inputMode={backup ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          placeholder={backup ? 'xxxxx-xxxxx' : '000000'}
          aria-label="Código de verificación"
          className="h-14 w-full border border-line bg-surface px-4 text-center font-mono text-2xl tracking-[0.4em] text-fg outline-none transition-colors placeholder:text-muted/50 focus:border-accent disabled:opacity-50"
        />
      </label>

      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted">
        <input type="checkbox" checked={trust} onChange={(event) => setTrust(event.target.checked)} className="mt-0.5 size-4 accent-(--accent)" />
        <span>Confiar en este dispositivo durante 30 días y no pedir el código de nuevo</span>
      </label>

      <Button full size="lg" type="submit" loading={loading} disabled={!ready}>Verificar</Button>

      <div className="flex flex-col items-center gap-2 text-sm">
        <button type="button" onClick={() => { setBackup((value) => !value); setCode(''); setError(null); }} className="cursor-pointer text-accent-text hover:underline">
          {backup ? 'Usar la app autenticadora' : 'Usar un código de respaldo'}
        </button>
        <button type="button" onClick={onBack} className="cursor-pointer text-muted transition-colors hover:text-fg">Volver a ingresar</button>
      </div>
    </form>
  )
}

export default TwoFactorForm
