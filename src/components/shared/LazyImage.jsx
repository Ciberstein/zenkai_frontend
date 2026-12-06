import React from 'react'
import clsx from 'clsx'

const RETRIES = 2;
const WAIT = 1500;

// Con ?r=N el navegador no reutiliza la respuesta fallida que pudiera tener guardada.
const retryUrl = (src, attempt) => (attempt ? `${src}${src.includes('?') ? '&' : '?'}r=${attempt}` : src);

// ─── LazyImage ────────────────────────────────────────────────────────────────

// Imagen que solo se pide cuando se acerca a la pantalla (loading="lazy"), aparece con un fundido al
// terminar de cargar y, si falla, se reintenta (hasta 2 veces) y vuelve a intentarse al recuperar la
// conexion. Si no hay manera, se oculta y se ve el fondo del contenedor, no el icono de imagen rota.
// Pensada para portadas, miniaturas y avatares dentro de un contenedor con fondo; las que van con
// opacidad propia (fondos difuminados) o son lo primero de la pagina se quedan con un <img> normal.
const LazyImage = ({ src, alt = '', className = '', ...props }) => {

  const [state, setState] = React.useState({ attempt: 0, loaded: false, failed: false });
  const img = React.useRef(null);

  // Otra imagen empieza de cero.
  React.useEffect(() => {
    setState({ attempt: 0, loaded: false, failed: false });
  }, [src]);

  // Una imagen ya en cache puede estar completa antes de que React enganche el evento.
  React.useEffect(() => {
    const node = img.current;
    if (node?.complete && node.naturalWidth > 0) setState((prev) => ({ ...prev, loaded: true }));
  }, [src, state.attempt]);

  // Si se perdio la conexion, al volver se reintentan las que se quedaron sin cargar.
  React.useEffect(() => {
    if (!state.failed) return;

    const retry = () => setState({ attempt: 1, loaded: false, failed: false });
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [state.failed]);

  const onError = () => {
    if (state.attempt >= RETRIES) return setState((prev) => ({ ...prev, failed: true }));

    setTimeout(() => setState((prev) => ({ ...prev, attempt: prev.attempt + 1 })), WAIT * (state.attempt + 1));
  };

  if (!src) return null;

  return (
    <img
      ref={img}
      src={retryUrl(src, state.attempt)}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable="false"
      onLoad={() => setState((prev) => ({ ...prev, loaded: true, failed: false }))}
      onError={onError}
      className={clsx(className, state.failed && 'invisible', !state.loaded && !state.failed && 'opacity-0', state.loaded && 'animate-fade-in')}
      {...props}
    />
  )
}

export default LazyImage
