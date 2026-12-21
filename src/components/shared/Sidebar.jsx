import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { Context } from '../../context'
import stats from '../../services/stats.services'

// ─── Constants ────────────────────────────────────────────────────────────────

const ITEMS = [
  { to: '/admin', label: 'Panel', end: true },
  { to: '/admin/catalog', label: 'Catalog' },
  { to: '/admin/manga', label: 'Manga' },
  { to: '/admin/comments', label: 'Comentarios' },
  { to: '/admin/accounts', label: 'Cuentas', adminOnly: true },
  { to: '/admin/jobs', label: 'Tareas', adminOnly: true },
  { to: '/admin/plans', label: 'Planes', adminOnly: true },
  { to: '/admin/subscribers', label: 'Suscriptores', adminOnly: true },
  { to: '/admin/logs', label: 'Logs', adminOnly: true },
  { to: '/admin/settings', label: 'Settings', adminOnly: true },
];

// ─── Admin ────────────────────────────────────────────────────────────────────

const Admin = () => {

  const { t } = useTranslation();
  const { admin } = React.useContext(Context.Admin);
  const { pathname } = useLocation();

  // Cuantas series tienen estrenos sin video: se vuelve a mirar al cambiar de pagina, asi baja al subir uno.
  const [pending, setPending] = React.useState(0);

  React.useEffect(() => {
    let current = true;
    stats.pending().then((list) => current && setPending(list.length)).catch(() => {});
    return () => { current = false; };
  }, [pathname]);

  return (
    <aside className="hidden w-56 shrink-0 overflow-y-auto border-r border-line p-3 lg:block">
      <nav>
        <ul className="flex flex-col gap-1">
          {ITEMS.filter((item) => admin || !item.adminOnly).map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) => clsx(
 'block px-3 py-2 text-sm transition-colors duration-150',
                  isActive
                    ? 'bg-accent/10 font-semibold text-accent-text'
                    : 'text-muted hover:bg-surface hover:text-fg',
                )}
              >
                {t(label)}
                {to === '/admin' && pending > 0 && (
                  <span
                    className="ml-2 inline-grid min-w-5 place-items-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold leading-5 text-white tnum"
                    title={`${pending} series con estrenos sin video`}
                  >
                    {pending}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

const Sidebar = { Admin };

export default Sidebar
