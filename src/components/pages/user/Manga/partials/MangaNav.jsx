import React from 'react'
import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { Context } from '../../../../../context'

// Subnavegacion de la seccion de manga: catalogo y, con sesion, la biblioteca de lectura del perfil.
const MangaNav = () => {

  const { auth } = React.useContext(Context.Auth);

  const items = [
    { to: '/manga', label: 'Catálogo', end: true },
    ...(auth ? [
      { to: '/watchlist?type=manga', label: 'Mi lista', end: true },
      { to: '/manga/library/favorites', label: 'Favoritos' },
      { to: '/manga/library/history', label: 'Historial' },
    ] : []),
  ];

  return (
    <nav aria-label="Manga" className="no-scrollbar -mt-2 flex gap-1 overflow-x-auto border-b border-line">
      {items.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => clsx(
            'relative shrink-0 px-4 py-2.5 font-display text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors',
            isActive ? 'text-fg after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-accent' : 'text-muted hover:text-fg',
          )}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default MangaNav
