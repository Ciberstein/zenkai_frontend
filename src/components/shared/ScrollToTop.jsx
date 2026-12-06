import React from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Al ir a otra pagina se empieza arriba: en una SPA el documento es el mismo y el navegador conserva
// el scroll de la anterior. Solo cuenta el cambio de ruta (no los filtros ni la pagina del catalogo, que
// viajan en la query) y se respeta atras/adelante, donde se espera volver a donde se estaba.
// `instant` porque el CSS global usa scroll-behavior: smooth y se veria bajar/subir a mano.
const ScrollToTop = () => {

  const { pathname } = useLocation();
  const type = useNavigationType();

  React.useLayoutEffect(() => {
    if (type === 'POP') return;

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // En el admin quien scrollea es el contenido, no la ventana.
    document.querySelector('main')?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export default ScrollToTop
