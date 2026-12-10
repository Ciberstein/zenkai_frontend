import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Brand from './Brand'
import useAdultAccess from '../../../hooks/useAdultAccess'
import * as app from '../../utils/install.js'

// ─── Constants ────────────────────────────────────────────────────────────────

const GROUPS = [
  {
    title: 'Explorar',
    links: [
      { to: '/catalog', label: 'Catalog' },
      { to: '/seasons', label: 'Seasons' },
      { to: '/schedule', label: 'Schedule' },
      { to: '/adult', label: 'Adult', adult: true },
      { to: '/search', label: 'Search' },
    ],
  },
  {
    title: 'Tu cuenta',
    links: [
      { to: '/watchlist', label: 'Watchlist' },
      { to: '/favorites', label: 'Favorites' },
      { to: '/history', label: 'History' },
      { to: '/settings', label: 'Settings' },
    ],
  },
];

const LANGUAGES = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
];

// ─── Instalar app ─────────────────────────────────────────────────────────────

const InstallApp = () => {
  const [, refresh] = useState(0);
  const [help, setHelp] = useState(false);
  useEffect(() => app.subscribe(() => refresh((n) => n + 1)), []);

  if (app.isStandalone()) return null;
  const ios = app.isIOS();
  if (!ios && !app.canInstall()) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => (ios ? setHelp((v) => !v) : app.install())}
        className="cursor-pointer border border-accent-text/60 px-3 py-1.5 font-mono text-xs tracking-[0.12em] text-accent-text transition-colors hover:bg-accent-text/10"
      >
        Instalar app
      </button>
      {ios && help && (
        <p className="max-w-[16rem] text-xs leading-relaxed text-muted">
          En Safari toca Compartir y luego «Añadir a pantalla de inicio».
        </p>
      )}
    </div>
  );
};

// ─── User ─────────────────────────────────────────────────────────────────────

const User = () => {

  const config = useSelector(state => state.config);
  const access = useAdultAccess();
  const { t, i18n } = useTranslation();

  const name = config?.['project_name'] ?? 'Zenkai';

  const setLanguage = (code) => {
    localStorage.setItem('lang', code);
    i18n.changeLanguage(code);
  };

  return (
    <footer className="relative mt-16 border-t border-line bg-surface/40 md:mt-24">
      <div aria-hidden="true" className="hazard absolute inset-x-0 top-0 h-1.5" />
      <div className="gutter grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10 md:py-14">
        <div className="col-span-2 flex max-w-xs flex-col gap-4 md:col-span-1">
          <Brand name={name} />
          <p className="text-sm leading-relaxed text-muted">
            Descubre, sigue y retoma tus series donde las dejaste.
          </p>
          <InstallApp />
        </div>

        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-4 font-mono text-xs font-normal tracking-[0.16em] text-accent-text">
              {group.title}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {group.links.filter((link) => !link.adult || access.allowed).map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-fg/80 transition-colors hover:text-accent-text">
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 md:col-span-1">
          <h2 className="mb-4 font-mono text-xs font-normal tracking-[0.16em] text-accent-text">
            Idioma
          </h2>
          <ul className="flex flex-row flex-wrap gap-x-5 gap-y-2.5 md:flex-col">
            {LANGUAGES.map(({ code, label }) => (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => setLanguage(code)}
                  aria-pressed={i18n.language === code}
                  className={
                    i18n.language === code
                      ? 'cursor-pointer text-sm font-semibold text-accent-text'
                      : 'cursor-pointer text-sm text-fg/80 transition-colors hover:text-accent-text'
                  }
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="gutter flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-muted">
          <p>© {new Date().getFullYear()} {name}. Metadatos por MyAnimeList.</p>
          <p aria-hidden="true" className="font-jp tracking-[0.3em]">全開</p>
        </div>
      </div>
    </footer>
  )
}

const Footer = { User };

export default Footer
