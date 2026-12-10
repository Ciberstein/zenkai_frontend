import React from 'react'
import { Link } from 'react-router-dom'

// Pantalla centrada de la biblioteca +18: bloque "18+", titular, texto y acciones.
export const AdultNotice = ({ title, text, children }) => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-24 text-center">
    <span className="cut grid size-20 place-items-center bg-accent font-display text-3xl font-bold tracking-wider text-accent-fg">
      18+
    </span>
    <h1 className="font-display-tight text-3xl font-bold">{title}</h1>
    <p className="text-[15px] text-muted">{text}</p>
    <div className="flex items-center gap-3">{children}</div>
  </div>
)

export const BackLink = () => (
  <Link to="/" className="inline-flex items-center px-4 text-sm text-muted hover:text-fg">Volver</Link>
)
