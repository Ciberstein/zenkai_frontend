import React from 'react'
import { useSelector } from 'react-redux'
import PinDialog from '../src/components/pages/user/Profiles/PinDialog'
import profiles from '../src/services/profiles.services'

// ─── useProfileSwitch ─────────────────────────────────────────────────────────

// Elegir un perfil: pide el PIN si hace falta (lo dice el servidor, que tambien lo exige al salir de
// un perfil infantil), deja el perfil elegido y recarga la pagina. Se recarga a proposito: lista,
// historial y "continuar viendo" son de cada perfil y asi ninguno se queda con datos del anterior.
//
// `choose(profile)` empieza el cambio; `dialog` va en el JSX de quien lo use.
const useProfileSwitch = () => {

  const account = useSelector((state) => state.account);
  const [asking, setAsking] = React.useState(null);
  const [error, setError] = React.useState(null);

  const done = () => {
    profiles.remember(account.id);

    // Desde la pantalla de perfiles se entra al inicio; desde cualquier otra se queda donde estaba.
    if (location.pathname === '/profiles') location.assign('/');
    else location.reload();
  };

  const run = async (profile, pin) => {
    await profiles.select(profile.id, pin);
    done();
  };

  const choose = async (profile) => {
    setError(null);

    // El que ya esta en uso (y sin bloqueo) no necesita al servidor.
    if (profile.active && !account.profileLocked) return done();

    if (profile.hasPin) return setAsking(profile);

    try {
      await run(profile);
    } catch (err) {
      const { code, message } = profiles.describe(err);

      if (code === 'PIN_REQUIRED' || code === 'PIN_WRONG') setAsking(profile);
      else setError(message);
    }
  };

  const dialog = asking && (
    <PinDialog
      title={asking.nickname}
      hint={account.profile?.isKids && !asking.isKids ? 'Un adulto debe introducir el PIN para salir del perfil infantil.' : null}
      onSubmit={(pin) => run(asking, pin)}
      onClose={() => setAsking(null)}
    />
  );

  return { choose, dialog, error };
}

export default useProfileSwitch
