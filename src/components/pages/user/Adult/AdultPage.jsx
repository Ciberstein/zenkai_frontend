import React from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Button } from '../../../material'
import { Context } from '../../../../context'
import { ROLES } from '../../../../utils/roles'
import { CatalogPage } from '../Catalog/CatalogPage'

// La confirmacion de edad se recuerda en el navegador: se pide una vez y no en
// cada visita. El acceso real lo decide el rol, que el servidor vuelve a comprobar.
const KEY = 'adult_ok';

const Notice = ({ title, text, children }) => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-24 text-center">
    <span className="cut grid size-20 place-items-center bg-accent font-display text-3xl font-bold tracking-wider text-accent-fg">
      18+
    </span>
    <h1 className="font-display-tight text-3xl font-bold">{title}</h1>
    <p className="text-[15px] text-muted">{text}</p>
    <div className="flex items-center gap-3">{children}</div>
  </div>
);

const back = <Link to="/" className="inline-flex items-center px-4 text-sm text-muted hover:text-fg">Volver</Link>;

export const AdultPage = () => {

  const { auth } = React.useContext(Context.Auth);
  const account = useSelector(state => state.account);

  const [ok, setOk] = React.useState(() => localStorage.getItem(KEY) === '1');

  const confirm = () => {
    localStorage.setItem(KEY, '1');
    setOk(true);
  };

  if (!auth) {
    return (
      <Notice title="Biblioteca +18" text="Inicia sesión con una cuenta que tenga acceso a la biblioteca +18.">
        <Link to="/login"><Button>Iniciar sesión</Button></Link>
        {back}
      </Notice>
    )
  }

  // La cuenta llega despues de validar la sesion: se espera para no mostrar un aviso falso.
  if (!account?.id) return null;

  if (account.authority < ROLES.ADULT) {
    return (
      <Notice
        title="Biblioteca +18"
        text="Esta biblioteca es un sitio aparte y requiere el plan Premium +18. Tu cuenta tiene acceso solo a la biblioteca normal."
      >
        {back}
      </Notice>
    )
  }

  if (!ok) {
    return (
      <Notice title="Contenido para adultos" text="Esta sección incluye anime con contenido explícito. Continúa solo si eres mayor de edad.">
        <Button onClick={confirm}>Soy mayor de 18</Button>
        {back}
      </Notice>
    )
  }

  return <CatalogPage adult />
}
