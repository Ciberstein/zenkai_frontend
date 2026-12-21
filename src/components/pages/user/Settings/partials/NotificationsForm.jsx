import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setProfile } from '../../../../../store/slices/account.slice'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Switch } from '../../../../material'
import { Panel, Row, Status } from './Panel'

// Avisos por correo. Se guardan al momento, sin boton: es un solo interruptor.
const NotificationsForm = () => {

  const dispatch = useDispatch();
  const enabled = useSelector((state) => state.account?.profile?.preferences?.emailAvailable) !== false;
  const [error, setError] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const change = async (value) => {
    setError(false);
    setSaving(true);

    try {
      const res = await api.patch(`${API_ROUTES.USER}/profile`, { preferences: { emailAvailable: value } });
      dispatch(setProfile(res.data));
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title="Correo"
      description="Los cambios se guardan solos al activar o desactivar."
      footer={error ? <Status tone="error">No se pudo guardar, inténtalo de nuevo</Status> : null}
    >
      <Row
        label="Aviso de títulos disponibles"
        description="Solo si agregaste a tu lista un título que aún no tenía episodios: te escribimos una vez, cuando estén todos."
      >
        <Switch checked={enabled} onChange={change} label={enabled ? 'Activado' : 'Desactivado'} className={saving ? 'opacity-60' : ''} />
      </Row>
    </Panel>
  )
}

export default NotificationsForm
