import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

// ¿Esta pantalla pertenece a la biblioteca +18? Lo son la seccion /adult y la ficha o el
// reproductor de un titulo +18. En la ficha se sabe por el propio titulo (o por lo que
// trae el enlace, para no parpadear en el tema normal mientras carga).
const useAdultSite = () => {

  const { pathname, state } = useLocation();
  const anime = useSelector(state => state.anime);

  if (pathname.startsWith('/adult')) return true;

  const id = pathname.match(/^\/(?:anime|watch)\/(\d+)/)?.[1];
  if (!id) return false;

  return Boolean(state?.adult) || (String(anime?.mal_id) === id && Boolean(anime?.adult));
}

export default useAdultSite
