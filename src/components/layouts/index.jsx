import React from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Navbar from '../shared/Navbar'
import Sidebar from '../shared/Sidebar'
import Footer from '../shared/Footer'
import useAdultSite from '../../../hooks/useAdultSite'

// ─── useTitle ─────────────────────────────────────────────────────────────────

const useTitle = (suffix = null) => {

  const config = useSelector(state => state.config);
  const { t } = useTranslation();
  const location = useLocation().pathname;

  React.useEffect(() => {
    const name = config?.['project_name'] ?? 'Zenkai';
    const section = suffix ?? location.split('/')[1];
    const label = section
      ? t(section.charAt(0).toUpperCase() + section.slice(1))
      : null;

    document.title = label ? `${name} — ${label}` : name;
  }, [config, location, suffix, t]);
};

// ─── User ─────────────────────────────────────────────────────────────────────

// Marco publico del sitio. `auth` solo cambia lo que muestra la barra: el
// catalogo se navega igual con o sin sesion.
const User = ({ children, auth = false }) => {

  useTitle();

  // La biblioteca +18 se viste distinta: mismo marco, otros colores y un resplandor de fondo.
  const adult = useAdultSite();

  return (
    <div
      data-site={adult ? 'adult' : undefined}
      className="isolate flex min-h-screen flex-col bg-bg pb-20 text-fg md:pb-0"
    >
      {adult && <div aria-hidden="true" className="adult-glow pointer-events-none fixed inset-0 -z-10" />}

      <Navbar.User auth={auth} />

      <main className="gutter min-w-0 flex-1 pt-[calc(var(--nav-h)+1.5rem)]">
        {children}
      </main>

      <Footer.User />
    </div>
  )
}

// ─── Watch ────────────────────────────────────────────────────────────────────

// El reproductor manda: sin barra superior, ni ancho maximo ni pie, y siempre en
// oscuro aunque el resto del sitio este en claro, que es como se ve un video. La
// propia pagina ocupa la pantalla entera.
const Watch = ({ children }) => {

  useTitle('Watch');

  const adult = useAdultSite();

  // Los tokens del tema +18 van en un nivel interior: `.dark` ya esta en el marco de fuera.
  return (
    <div className="dark bg-black">
      <div data-site={adult ? 'adult' : undefined} className="text-fg">{children}</div>
    </div>
  )
}

// ─── Admin ────────────────────────────────────────────────────────────────────

const Admin = ({ children }) => {

  useTitle('Admin');

  // La ventana no debe scrollear nunca aqui: los elementos con posicion absoluta o los menus que salen
  // del marco alargan el documento y dejan scrollear hacia un fondo vacio. Solo scrollea el contenido.
  React.useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = previous; };
  }, []);

  return (
    // La pagina no scrollea: la barra y el menu lateral se quedan quietos y solo el contenido se desplaza.
    <div className="relative flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <div className="shrink-0">
        <Navbar.Admin />
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-375 flex-1">
        <Sidebar.Admin />
        <main className="min-w-0 flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  )
}

const Layouts = { User, Watch, Admin };

export default Layouts
