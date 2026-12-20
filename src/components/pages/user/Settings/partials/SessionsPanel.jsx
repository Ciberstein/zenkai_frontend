import React from 'react'
import { Button, Dialog } from '../../../../material'
import security_service from '../../../../../services/security.services'
import { Panel, Status } from './Panel'
import { DeviceRow, ListSkeleton } from './Devices'
import { ago, place, useList } from './devices.util'

// Sesiones abiertas: un dispositivo, una fila. Cerrar una la invalida al instante (su token de acceso
// deja de servir en la siguiente peticion); si es la que se esta usando, se vuelve al login.
const SessionsPanel = () => {

  const { items, failed, load } = useList(security_service.sessions);

  const [target, setTarget] = React.useState(null);   // sesion que se va a cerrar | 'others'
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState(null);

  const others = items?.filter((item) => !item.current).length ?? 0;

  const confirm = async () => {
    setBusy(true);

    try {
      if (target === 'others') {
        const { closed } = await security_service.closeOthers();
        setMessage({ tone: 'ok', text: closed === 1 ? 'Se cerró 1 sesión' : `Se cerraron ${closed} sesiones` });
      } else {
        const { self } = await security_service.closeSession(target.id);

        // Cerro la suya: el servidor ya limpio las cookies, hay que volver a entrar.
        if (self) return window.location.assign('/login');

        setMessage({ tone: 'ok', text: 'Sesión cerrada' });
      }

      await load();
    } catch {
      setMessage({ tone: 'error', text: 'No se pudo cerrar la sesión, inténtalo de nuevo' });
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  return (
    <>
      <Panel
        title="Sesiones activas"
        description="Los dispositivos donde tu cuenta tiene la sesión abierta. Si no reconoces alguno, ciérralo y cambia tu contraseña."
        footer={(message || others > 0) && (
          <>
            {message && <Status tone={message.tone}>{message.text}</Status>}
            {others > 0 && <Button color="danger" size="sm" onClick={() => setTarget('others')}>Cerrar las demás sesiones</Button>}
          </>
        )}
      >
        {items === null && <ListSkeleton />}
        {failed && <p role="alert" className="text-sm text-red-400">No se pudieron cargar las sesiones.</p>}

        {items?.length > 0 && (
          <ul>
            {items.map((item) => (
              <DeviceRow
                key={item.id}
                item={item}
                detail={`${place(item)} · ${item.current ? 'Activa ahora' : `Activa ${ago(item.lastSeenAt)}`}`}
              >
                <Button color="outline" size="sm" onClick={() => setTarget(item)}>Cerrar</Button>
              </DeviceRow>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog
        open={Boolean(target)}
        onClose={() => !busy && setTarget(null)}
        size="sm"
        title={target === 'others' ? '¿Cerrar las demás sesiones?' : target?.current ? '¿Cerrar esta sesión?' : '¿Cerrar la sesión en ese dispositivo?'}
        actions={
          <>
            <Button color="ghost" size="sm" disabled={busy} onClick={() => setTarget(null)}>Cancelar</Button>
            <Button color="danger" size="sm" loading={busy} onClick={confirm}>Cerrar sesión</Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {target === 'others'
            ? 'Se cerrarán todas las sesiones menos la de este dispositivo.'
            : target?.current
              ? 'Tendrás que volver a iniciar sesión.'
              : `${target?.browser} en ${target?.os} dejará de tener acceso a tu cuenta.`}
        </p>
      </Dialog>
    </>
  )
}

export default SessionsPanel
