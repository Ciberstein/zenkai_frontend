import React from 'react'
import { useSelector } from 'react-redux'
import { Context } from '../src/context'
import { ROLES } from '../src/utils/roles'

// Quien no tiene el rol +18 no debe ver ni rastro de esa biblioteca: ni enlaces, ni
// avisos, ni paginas. Esto solo decide que se muestra; el servidor es quien niega el
// acceso de verdad (y responde como si el titulo no existiera).
// `ready` es falso mientras llega la cuenta tras validar la sesion.
const useAdultAccess = () => {

  const { auth } = React.useContext(Context.Auth);
  const account = useSelector(state => state.account);

  return {
    ready: !auth || Boolean(account?.id),
    // Un perfil infantil nunca, tenga la cuenta el rol que tenga.
    allowed: Boolean(auth && account?.authority >= ROLES.ADULT && !account?.profile?.isKids),
  };
}

export default useAdultAccess
