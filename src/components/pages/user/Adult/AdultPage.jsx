import React from 'react'
import { Button } from '../../../material'
import { Navigate } from 'react-router-dom'
import { AdultNotice, BackLink } from '../../../shared/AdultNotice'
import useAdultAccess from '../../../../../hooks/useAdultAccess'
import { CatalogPage } from '../Catalog/CatalogPage'

// La confirmacion de edad se recuerda en el navegador: se pide una vez y no en
// cada visita. El acceso real lo decide el rol, que el servidor vuelve a comprobar.
const KEY = 'adult_ok';

export const AdultPage = () => {

  const { ready, allowed } = useAdultAccess();

  const [ok, setOk] = React.useState(() => localStorage.getItem(KEY) === '1');

  const confirm = () => {
    localStorage.setItem(KEY, '1');
    setOk(true);
  };

  // Sin el rol, esta ruta es como cualquier otra que no existe.
  if (!ready) return null;
  if (!allowed) return <Navigate to="/" replace />

  if (!ok) {
    return (
      <AdultNotice title="Contenido para adultos" text="Esta sección incluye anime y manga con contenido explícito. Continúa solo si eres mayor de edad.">
        <Button onClick={confirm}>Soy mayor de 18</Button>
        <BackLink />
      </AdultNotice>
    )
  }

  return <CatalogPage adult />
}
