import React from 'react'
import { useSelector } from 'react-redux'
import { Button, Dialog } from '../../../../material'
import security_service from '../../../../../services/security.services'
import { Panel, Status } from './Panel'
import { DeviceRow, ListSkeleton } from './Devices'
import { ago, day, place, useList } from './devices.util'

// Dispositivos que se saltan el codigo del doble factor. Solo existen con el doble factor activo.
const TrustedDevicesPanel = () => {

  const enabled = Boolean(useSelector((state) => state.account?.twoFactorEnabled));
  const { items, failed, load } = useList(security_service.devices);

  const [target, setTarget] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState(null);

  const trustThis = async () => {
    setBusy(true);

    try {
      await security_service.trustThis();
      setMessage({ tone: 'ok', text: 'Este dispositivo ahora es de confianza' });
      await load();
    } catch {
      setMessage({ tone: 'error', text: 'No se pudo marcar este dispositivo' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);

    try {
      await security_service.forget(target.id);
      setMessage({ tone: 'ok', text: 'Dispositivo retirado' });
      await load();
    } catch {
      setMessage({ tone: 'error', text: 'No se pudo retirar el dispositivo' });
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const hasCurrent = items?.some((item) => item.current);

  return (
    <>
      <Panel
        title="Dispositivos de confianza"
        description="En estos dispositivos no se pide el código de verificación al iniciar sesión. Caducan a los 30 días."
        footer={(message || (enabled && items && !hasCurrent)) && (
          <>
            {message && <Status tone={message.tone}>{message.text}</Status>}
            {enabled && items && !hasCurrent && (
              <Button color="outline" size="sm" loading={busy} onClick={trustThis}>Confiar en este dispositivo</Button>
            )}
          </>
        )}
      >
        {items === null && <ListSkeleton />}
        {failed && <p role="alert" className="text-sm text-red-400">No se pudieron cargar los dispositivos.</p>}

        {items?.length === 0 && !failed && (
          <p className="text-sm text-muted">
            {enabled
              ? 'Todavía no hay dispositivos de confianza. Puedes marcarlos al iniciar sesión.'
              : 'Activa la verificación en dos pasos para poder marcar dispositivos como de confianza.'}
          </p>
        )}

        {items?.length > 0 && (
          <ul>
            {items.map((item) => (
              <DeviceRow
                key={item.id}
                item={item}
                detail={`${place(item)} · Usado ${ago(item.lastUsedAt)} · Vence ${day(item.expiresAt)}`}
              >
                <Button color="outline" size="sm" onClick={() => setTarget(item)}>Quitar</Button>
              </DeviceRow>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog
        open={Boolean(target)}
        onClose={() => !busy && setTarget(null)}
        size="sm"
        title="¿Quitar este dispositivo?"
        actions={
          <>
            <Button color="ghost" size="sm" disabled={busy} onClick={() => setTarget(null)}>Cancelar</Button>
            <Button color="danger" size="sm" loading={busy} onClick={remove}>Quitar</Button>
          </>
        }
      >
        <p className="text-sm text-muted">En {target?.browser} ({target?.os}) se volverá a pedir el código al iniciar sesión.</p>
      </Dialog>
    </>
  )
}

export default TrustedDevicesPanel
