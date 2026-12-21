import React from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { Context } from '../../context'
import profiles from '../../services/profiles.services'
import ProfilesPage from '../pages/user/Profiles/ProfilesPage'

// ─── ProfileGate ──────────────────────────────────────────────────────────────

// Con la sesion iniciada y varios perfiles, antes de entrar se elige cual usar ("¿Quién está
// viendo?"). También cuando el perfil principal tiene PIN y este navegador no ha elegido ninguno:
// el servidor no sirve nada personal hasta entonces. Un invitado, o una cuenta con un solo perfil
// sin PIN, pasa directo.
const ProfileGate = ({ children }) => {

  const { auth } = React.useContext(Context.Auth);
  const account = useSelector((state) => state.account);
  const loaded = useSelector((state) => state.loader);
  const { pathname } = useLocation();

  if (!auth) return children;

  // La cuenta llega despues de validar la sesion: se espera, salvo que la peticion haya terminado sin ella.
  if (!account?.id) return loaded ? children : null;

  const needed = account.profileLocked || (account.profiles?.length > 1 && !profiles.chosen(account.id));

  // /profiles ya es esa misma pantalla (y la de administrar).
  if (needed && pathname !== '/profiles') return <ProfilesPage gate />;

  return children;
}

export default ProfileGate
