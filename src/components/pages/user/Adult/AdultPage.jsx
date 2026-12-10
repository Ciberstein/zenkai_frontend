import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../material'
import { CatalogPage } from '../Catalog/CatalogPage'

// La confirmacion de edad se recuerda en el navegador: se pide una vez y no en
// cada visita. No es verificacion real, solo un aviso antes de mostrar el +18.
const KEY = 'adult_ok';

export const AdultPage = () => {

  const [ok, setOk] = React.useState(() => localStorage.getItem(KEY) === '1');

  const confirm = () => {
    localStorage.setItem(KEY, '1');
    setOk(true);
  };

  if (ok) return <CatalogPage adult />;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-24 text-center">
      <p className="eyebrow">+18</p>
      <h1 className="font-display-tight text-3xl font-bold">Contenido para adultos</h1>
      <p className="text-[15px] text-muted">
        Esta sección incluye anime con contenido explícito. Continúa solo si eres mayor de edad.
      </p>
      <div className="flex gap-3">
        <Button onClick={confirm}>Soy mayor de 18</Button>
        <Link to="/" className="inline-flex items-center px-4 text-sm text-muted hover:text-fg">Volver</Link>
      </div>
    </div>
  )
}
