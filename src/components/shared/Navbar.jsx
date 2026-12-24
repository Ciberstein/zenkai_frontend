import React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import useAdultSite from '../../../hooks/useAdultSite'
import useAdultAccess from '../../../hooks/useAdultAccess'
import useProfileSwitch from '../../../hooks/useProfileSwitch'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setDark } from '../../store/slices/dark.slice'
import auth_service from '../../services/auth.services'
import SearchBar from './SearchBar'
import Avatar from './Avatar'
import Brand from './Brand'
import Icon from './Icon'
import clsx from 'clsx'
import { ROLES } from '../../utils/roles'

// ─── Constants ────────────────────────────────────────────────────────────────

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/catalog', label: 'Catalog' },
  { to: '/seasons', label: 'Seasons' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/adult', label: 'Adult', adult: true },
];

// Barra inferior del movil: los cinco destinos de uso diario, al alcance del
// pulgar. El ultimo (mi lista, o entrar sin sesion) se resuelve en el componente.
const TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/catalog', label: 'Catalog', icon: 'grid' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/schedule', label: 'Schedule', icon: 'calendar' },
];

const ITEM = clsx(
  'flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-fg/90',
  'transition-colors data-focus:bg-surface-2 data-focus:text-fg',
);

// ─── User ─────────────────────────────────────────────────────────────────────

const User = ({ auth }) => {

  const [scrolled, setScrolled] = React.useState(false);

  const account = useSelector(state => state.account);
  const config = useSelector(state => state.config);
  const dark = useSelector(state => state.dark);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  // Transparente sobre la portada y de cristal al bajar: el hero se ve entero
  // al entrar y la navegacion sigue legible despues.
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const name = config?.['project_name'] ?? 'Zenkai';
  const adult = useAdultSite();
  const { pathname } = useLocation();
  const access = useAdultAccess();
  const { choose, dialog } = useProfileSwitch();

  // Los demas perfiles de la cuenta, para cambiar sin salir de la pagina.
  const others = (account?.profiles ?? []).filter((profile) => !profile.active);

  return (
    <>
      <header
        className={clsx(
          'fixed inset-x-0 top-0 z-40 h-(--nav-h) transition-[background-color,box-shadow,backdrop-filter] duration-500',
          scrolled
            ? 'glass shadow-[0_1px_0_0_var(--line)]'
            : 'bg-linear-to-b from-bg/85 via-bg/35 to-transparent',
        )}
      >
        <nav className="mx-auto flex h-full max-w-375 items-center gap-2 px-4 sm:px-6 lg:px-10">
          <Brand name={name} kanji={!adult} className={adult ? 'mr-2' : 'mr-4 lg:mr-8'} />

          {adult && (
            <span className="cut-xs mr-4 bg-accent px-2 py-1 font-display text-[11px] font-bold leading-none tracking-[0.14em] text-accent-fg lg:mr-8">
              +18
            </span>
          )}

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.filter((link) => !link.adult || access.allowed).map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) => clsx(
                    'group relative block px-3.5 py-2 font-display text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200',
                    isActive ? 'text-fg' : 'text-muted hover:text-fg',
                  )}
                >
                  {({ isActive }) => (
                    <>
                      {t(label)}
                      <span
                        aria-hidden="true"
                        className={clsx(
                          'absolute inset-x-3.5 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-300 ease-out-expo',
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50',
                        )}
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1">
            {/* En el movil se muestra donde la busqueda vive en la pantalla (catalogo, busqueda y +18); en el resto, el menu lleva a /search. */}
            <SearchBar className={adult || pathname === '/catalog' || pathname === '/search' ? 'flex' : 'hidden md:flex'} />

            <button
              type="button"
              onClick={() => dispatch(setDark(!dark))}
              aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className={clsx(
                'grid size-10 shrink-0 cursor-pointer place-items-center text-fg transition-colors hover:bg-surface-2/80',
              )}
            >
              <Icon name={dark ? 'sun' : 'moon'} className="size-4.75" />
            </button>

            {auth ? (
              <Menu>
                <MenuButton
                  aria-label="Cuenta"
                  className="ml-1 cursor-pointer transition-opacity hover:opacity-80 data-open:opacity-80"
                >
                  <Avatar src={account?.profile?.avatar} name={account?.profile?.nickname ?? account?.username} size="size-9" />
                </MenuButton>

                <MenuItems
                  anchor="bottom end"
                  transition
                  className={clsx(
                    'glass cut z-50 mt-3 w-60 p-2 [--anchor-gap:6px]',
                    'shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] text-fg',
                    'origin-top-right transition duration-200 ease-out-expo',
                    'data-closed:-translate-y-1 data-closed:scale-95 data-closed:opacity-0',
                  )}
                >
                  <div className="flex items-center gap-3 px-3 pb-3 pt-2">
                    <Avatar src={account?.profile?.avatar} name={account?.profile?.nickname ?? account?.username} size="size-10" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{account?.profile?.nickname || account?.username}</p>
                      <p className="truncate text-xs text-muted">{account?.email}</p>
                    </div>
                  </div>

                  {others.length > 0 && (
                    <div className="border-t border-line pt-1.5">
                      {others.map((profile) => (
                        <MenuItem key={profile.id}>
                          <button type="button" onClick={() => choose(profile)} className={clsx(ITEM, 'cursor-pointer')}>
                            <Avatar src={profile.avatar} name={profile.nickname} size="size-6" className="text-[11px]" />
                            <span className="min-w-0 flex-1 truncate">{profile.nickname}</span>
                            {profile.hasPin && <Icon name="lock" className="size-3.5 text-muted" />}
                          </button>
                        </MenuItem>
                      ))}
                    </div>
                  )}

                  {!account?.profile?.isKids && (
                    <div className={clsx(others.length === 0 && 'border-t border-line pt-1.5')}>
                      <MenuItem><Link to="/profiles" className={ITEM}><Icon name="users" className="size-4.5 text-muted" />Administrar perfiles</Link></MenuItem>
                    </div>
                  )}

                  <div className="border-t border-line pt-1.5">
                    <MenuItem><Link to="/watchlist" className={ITEM}><Icon name="list" className="size-4.5 text-muted" />{t('Watchlist')}</Link></MenuItem>
                    <MenuItem><Link to="/favorites" className={ITEM}><Icon name="heart" className="size-4.5 text-muted" />{t('Favorites')}</Link></MenuItem>
                    <MenuItem><Link to="/history" className={ITEM}><Icon name="history" className="size-4.5 text-muted" />{t('History')}</Link></MenuItem>
                    <MenuItem><Link to="/settings" className={ITEM}><Icon name="settings" className="size-4.5 text-muted" />{t('Settings')}</Link></MenuItem>

                    {account?.authority >= ROLES.MODERATOR && (
                      <MenuItem><Link to="/admin" className={ITEM}><Icon name="shield" className="size-4.5 text-muted" />Administración</Link></MenuItem>
                    )}
                  </div>

                  <div className="mt-1.5 border-t border-line pt-1.5">
                    <MenuItem>
                      <button
                        type="button"
                        onClick={() => auth_service.disconnect()}
                        className={clsx(ITEM, 'cursor-pointer text-red-400 data-focus:text-red-300')}
                      >
                        <Icon name="logout" className="size-4.5" />
                        {t('Logout')}
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </Menu>
            ) : (
              <Link
                to="/login"
                className="cut-sm cut-focus ml-2 shrink-0 bg-accent px-5 py-2 font-display text-sm font-bold uppercase tracking-[0.08em] text-accent-fg transition-[filter] hover:brightness-110"
              >
                {t('Login')}
              </Link>
            )}
          </div>
        </nav>
      </header>

      {dialog}

      {/* Barra inferior (solo movil). */}
      <nav
        aria-label="Navegación principal"
        className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-around">
          {TABS.map(({ to, label, icon, end }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) => clsx(
                  'flex flex-col items-center gap-1 py-2.5 font-mono text-[10px] uppercase tracking-wider transition-colors',
                  isActive ? 'text-accent-text' : 'text-muted',
                )}
              >
                <Icon name={icon} className="size-5.5" />
                {t(label)}
              </NavLink>
            </li>
          ))}

          <li className="flex-1">
            <NavLink
              to={auth ? '/watchlist' : '/login'}
              className={({ isActive }) => clsx(
                'flex flex-col items-center gap-1 py-2.5 font-mono text-[10px] uppercase tracking-wider transition-colors',
                isActive ? 'text-accent-text' : 'text-muted',
              )}
            >
              <Icon name={auth ? 'list' : 'user'} className="size-5.5" />
              {auth ? t('Watchlist') : 'Entrar'}
            </NavLink>
          </li>
        </ul>
      </nav>
    </>
  )
}

// ─── Admin ────────────────────────────────────────────────────────────────────

const Admin = () => {

  const account = useSelector(state => state.account);

  return (
    <header className="border-b border-line bg-surface/60 backdrop-blur">
      <nav className="mx-auto flex max-w-375 items-center gap-4 px-4 py-3 lg:px-8">
        <Brand to="/admin" kanji={false} />
        <span className="bg-surface-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-muted">
          Admin
        </span>

        <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg">
          <Icon name="arrow-left" className="size-4" />
          Volver al sitio
        </Link>

        <Avatar src={account?.profile?.avatar} name={account?.username} />
      </nav>
    </header>
  )
}

const Navbar = { User, Admin };

export default Navbar
