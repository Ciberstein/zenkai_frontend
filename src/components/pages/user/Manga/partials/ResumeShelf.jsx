import React from 'react'
import { Context } from '../../../../../context'
import manga_service from '../../../../../services/manga.services'
import Rail from '../../../../shared/Rail'
import MangaCard from '../../../../shared/MangaCard'
import { readPath } from '../../../../../utils/manga.util'

// "Continuar leyendo": el capitulo sin terminar mas reciente de cada obra, en la pagina que se dejo.
const ResumeShelf = () => {

  const { auth } = React.useContext(Context.Auth);
  const [items, setItems] = React.useState([]);

  React.useEffect(() => {
    setItems([]);
    if (!auth) return;

    let current = true;
    manga_service.resume().then((res) => { if (current && res.data) setItems(res.data); });

    return () => { current = false; };
  }, [auth]);

  return (
    <Rail
      title="Continuar leyendo"
      items={items}
      render={(entry) => (
        <MangaCard
          manga={entry.manga}
          to={readPath(entry.manga.malId, entry.chapter.number, entry.chapter.language)}
          subtitle={`Cap. ${Number(entry.chapter.number)} · pág. ${entry.page}${entry.pages ? `/${entry.pages}` : ''}`}
          progress={entry.pages ? Math.round((entry.page / entry.pages) * 100) : 0}
        />
      )}
    />
  )
}

export default ResumeShelf
