import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setProfile } from '../../../../../store/slices/account.slice'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Switch } from '../../../../material'

// Avisos por correo. Se guardan al momento, sin boton: es un solo interruptor.
const NotificationsForm = () => {

  const dispatch = useDispatch();
  const enabled = useSelector((state) => state.account?.profile?.preferences?.emailAvailable) !== false;
  const [error, setError] = React.useState(false);

  const change = async (value) => {
    setError(false);

    try {
      const res = await api.patch(`${API_ROUTES.USER}/profile`, { preferences: { emailAvailable: value } });
      dispatch(setProfile(res.data));
    } catch {
      setError(true);
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em]">Correo</h2>

      <Switch checked={enabled} onChange={change} label="Avisarme cuando un título de mi lista esté disponible" />

      <p className="text-xs text-muted">
        Solo si lo agregaste cuando aún no tenía episodios: te escribimos una vez, cuando estén todos.
      </p>

      {error && <p role="alert" className="text-xs text-red-400">No se pudo guardar, inténtalo de nuevo.</p>}
    </div>
  )
}

export default NotificationsForm
