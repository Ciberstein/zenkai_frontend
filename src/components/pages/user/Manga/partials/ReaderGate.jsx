import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../../material'
import Icon from '../../../../shared/Icon'
import { rememberReturn } from '../../../../../utils/returnTo'
import { limitReset, untilDate } from '../../../../../utils/manga.util'

// Lo que ve el lector en lugar de las paginas cuando no puede abrir el capitulo: sin sesion, acceso adelantado
// reservado a Premium+, o limite diario del plan gratuito. Cada caso dice por que y ofrece la salida.
const COPY = {
  login: {
    title: 'Inicia sesión para leer',
    text: 'Leer es solo para usuarios con cuenta. Es gratis, y al entrar volverás justo a este capítulo.',
  },
  early: {
    title: 'Acceso adelantado',
    text: ({ until }) => `Este capítulo es exclusivo de Premium+${until ? ` hasta el ${until}` : ''}. Después lo podrá leer todo el mundo.`,
  },
  limit: {
    title: 'Llegaste al límite de hoy',
    text: ({ reset, limit }) => `El plan gratuito permite abrir ${limit ?? 5} capítulos nuevos al día. Se renueva a las ${reset}. Con Premium lees sin límite.`,
  },
}

const ReaderGate = ({ kind, mangaTitle, chapterLabel, malId, earlyUntil = null, limit = null }) => {

  const { pathname } = useLocation();
  const copy = COPY[kind];
  const text = typeof copy.text === 'function' ? copy.text({ until: untilDate(earlyUntil), reset: limitReset(), limit }) : copy.text;

  return (
    <div className="relative grid min-h-dvh place-items-center bg-black px-5 text-white">
      <Link to={`/manga/${malId}`} className="absolute left-4 top-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-white/70 transition-colors hover:text-white">
        <Icon name="arrow-left" className="size-4" />
        {mangaTitle}{chapterLabel ? ` · ${chapterLabel}` : ''}
      </Link>

      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <span className="cut grid size-16 place-items-center bg-accent text-accent-fg">
          <Icon name="lock" className="size-8" />
        </span>

        <div className="flex flex-col gap-2">
          <h1 className="font-display-tight text-3xl font-bold sm:text-4xl">{copy.title}</h1>
          <p className="text-[15px] text-white/70">{text}</p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {kind === 'login' ? (
            <>
              <Button as={Link} to="/login" size="lg" onClick={() => rememberReturn(pathname)} className="sm:min-w-44">Iniciar sesión</Button>
              <Button as={Link} to="/register" size="lg" color="glass" onClick={() => rememberReturn(pathname)} className="sm:min-w-44">Crear cuenta</Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/settings" size="lg" className="sm:min-w-44">Ver planes</Button>
              <Button as={Link} to={`/manga/${malId}`} size="lg" color="glass" className="sm:min-w-44">Volver a la obra</Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ReaderGate
