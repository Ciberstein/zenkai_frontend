import React from 'react'
import QRCode from 'qrcode'
import { useDispatch, useSelector } from 'react-redux'
import { setAccount } from '../../../../../store/slices/account.slice'
import { Button, Dialog } from '../../../../material'
import Icon from '../../../../shared/Icon'
import security_service from '../../../../../services/security.services'
import { spanish } from '../../../../../utils/auth.util'
import { Panel, Row, Status } from './Panel'

const message = (err, fallback) => spanish(err.response?.data?.message, fallback);

// Campo de codigo de 6 digitos (o de respaldo si `backup`), sin la caja de Input de react-hook-form.
const CodeField = ({ id, label, value, onChange, backup = false, autoFocus = false }) => (
  <label htmlFor={id} className="flex flex-col gap-1.5">
    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{label}</span>
    <input
      id={id}
      value={value}
      autoFocus={autoFocus}
      inputMode={backup ? 'text' : 'numeric'}
      autoComplete="one-time-code"
      placeholder={backup ? '000000 o xxxxx-xxxxx' : '000000'}
      onChange={(event) => onChange(backup ? event.target.value.trim().slice(0, 11) : event.target.value.replace(/\D/g, '').slice(0, 6))}
      className="h-11 w-full border border-line bg-surface px-3.5 font-mono text-lg tracking-[0.3em] text-fg outline-none transition-colors placeholder:text-sm placeholder:tracking-normal placeholder:text-muted/60 focus:border-accent"
    />
  </label>
)

// ─── Alta: QR, confirmacion y codigos de respaldo ─────────────────────────────

const Enroll = ({ onDone, onCancel }) => {

  const [data, setData] = React.useState(null);        // { secret, url, qr }
  const [code, setCode] = React.useState('');
  const [backup, setBackup] = React.useState(null);    // codigos de respaldo, tras activar
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    let current = true;

    (async () => {
      try {
        const { secret, url } = await security_service.setup();
        const qr = await QRCode.toDataURL(url, { margin: 1, width: 224 });
        if (current) setData({ secret, qr });
      } catch (err) {
        if (current) setError(message(err, 'No se pudo preparar la verificación'));
      }
    })();

    return () => { current = false; };
  }, []);

  const confirm = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const { backupCodes } = await security_service.enable(code);
      setBackup(backupCodes);
    } catch (err) {
      setError(message(err, 'No se pudo activar'));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(backup.join('\n'));
    setCopied(true);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([`Códigos de respaldo de ZENKAI\nCada uno sirve una sola vez.\n\n${backup.join('\n')}\n`], { type: 'text/plain' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'zenkai-codigos-de-respaldo.txt' });

    link.click();
    URL.revokeObjectURL(url);
  };

  // Ya activo: se muestran los codigos de respaldo, una sola vez.
  if (backup) {
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-start gap-2.5 text-sm">
          <Icon name="check" className="mt-0.5 size-5 shrink-0 text-accent-text" />
          <span><strong>Verificación en dos pasos activada.</strong> Guarda estos códigos de respaldo en un lugar seguro: si pierdes tu teléfono, son la única forma de entrar. No se volverán a mostrar.</span>
        </p>

        <ul className="grid grid-cols-2 gap-2 border border-line bg-bg p-4 font-mono text-sm tracking-wider">
          {backup.map((item) => <li key={item} className="select-all">{item}</li>)}
        </ul>

        <div className="flex flex-wrap gap-2">
          <Button color="outline" size="sm" icon={<Icon name="copy" className="size-4" />} onClick={copy}>{copied ? 'Copiados' : 'Copiar'}</Button>
          <Button color="outline" size="sm" onClick={download}>Descargar .txt</Button>
          <Button size="sm" className="ml-auto" onClick={() => onDone(true)}>Ya los guardé</Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={confirm} className="flex flex-col gap-5">
      <ol className="flex flex-col gap-1 text-sm text-muted">
        <li><strong className="text-fg">1.</strong> Instala una app autenticadora (Google Authenticator, Authy, 1Password…).</li>
        <li><strong className="text-fg">2.</strong> Escanea el código QR o escribe la clave a mano.</li>
        <li><strong className="text-fg">3.</strong> Ingresa el código de 6 dígitos que muestra la app.</li>
      </ol>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="grid size-56 shrink-0 place-items-center self-center bg-white sm:self-start">
          {data ? <img src={data.qr} alt="Código QR para la app autenticadora" className="size-full" /> : <span className="size-6 animate-spin rounded-full border-2 border-black/30 border-t-black" aria-hidden="true" />}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {data && (
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Clave manual</span>
              <code className="select-all break-all border border-line bg-bg px-3 py-2 font-mono text-[13px] tracking-wider">{data.secret.match(/.{1,4}/g).join(' ')}</code>
            </div>
          )}

          <CodeField id="enroll-code" label="Código de la app" value={code} onChange={(value) => { setCode(value); setError(null); }} autoFocus />

          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={busy} disabled={!data || code.length !== 6}>Activar</Button>
            <Button type="button" color="ghost" size="sm" disabled={busy} onClick={onCancel}>Cancelar</Button>
          </div>
        </div>
      </div>
    </form>
  )
}

// ─── Desactivar ───────────────────────────────────────────────────────────────

const DisableDialog = ({ open, onClose, onDone }) => {

  const [password, setPassword] = React.useState('');
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (open) { setPassword(''); setCode(''); setError(null); }
  }, [open]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      await security_service.disable({ password, code });
      onDone();
    } catch (err) {
      setError(message(err, 'No se pudo desactivar'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      size="sm"
      title="Desactivar la verificación en dos pasos"
      actions={
        <>
          <Button color="ghost" size="sm" disabled={busy} onClick={onClose}>Cancelar</Button>
          <Button color="danger" size="sm" type="submit" form="disable-2fa" loading={busy} disabled={!password || code.length < 6}>Desactivar</Button>
        </>
      }
    >
      <form id="disable-2fa" onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-sm text-muted">Tu cuenta quedará protegida solo por la contraseña, y se quitarán todos los dispositivos de confianza.</p>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Contraseña</span>
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full border border-line bg-surface px-3.5 text-sm text-fg outline-none transition-colors focus:border-accent"
          />
        </label>

        <CodeField id="disable-code" label="Código de la app o de respaldo" value={code} onChange={setCode} backup />

        {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
      </form>
    </Dialog>
  )
}

// ─── TwoFactorPanel ───────────────────────────────────────────────────────────

const TwoFactorPanel = () => {

  const dispatch = useDispatch();
  const account = useSelector((state) => state.account);
  const enabled = Boolean(account?.twoFactorEnabled);

  const [enrolling, setEnrolling] = React.useState(false);
  const [disabling, setDisabling] = React.useState(false);
  const [done, setDone] = React.useState(null);

  const finish = (value) => {
    dispatch(setAccount({ ...account, twoFactorEnabled: value }));
    setEnrolling(false);
    setDisabling(false);
    setDone(value ? 'Verificación en dos pasos activada' : 'Verificación en dos pasos desactivada');
  };

  return (
    <>
      <Panel
        title="Verificación en dos pasos"
        description="Además de la contraseña, se pide un código de tu app autenticadora al iniciar sesión en un dispositivo nuevo."
        footer={done && !enrolling && <Status tone="ok">{done}</Status>}
      >
        {enrolling ? (
          <Enroll onDone={finish} onCancel={() => setEnrolling(false)} />
        ) : (
          <Row
            label={enabled ? 'Activada' : 'Desactivada'}
            description={enabled
              ? 'Pedimos el código en los dispositivos que no sean de confianza. Si pierdes el teléfono, usa un código de respaldo.'
              : 'Recomendado: protege tu cuenta aunque alguien conozca tu contraseña.'}
          >
            {enabled
              ? <Button color="danger" size="sm" onClick={() => setDisabling(true)}>Desactivar</Button>
              : <Button size="sm" onClick={() => { setDone(null); setEnrolling(true); }}>Activar</Button>}
          </Row>
        )}
      </Panel>

      <DisableDialog open={disabling} onClose={() => setDisabling(false)} onDone={() => finish(false)} />
    </>
  )
}

export default TwoFactorPanel
