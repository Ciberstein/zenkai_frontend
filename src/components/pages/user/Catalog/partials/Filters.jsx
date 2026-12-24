import React from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { Select } from '../../../../material'
import { KINDS } from '../../../../shared/KindSelect'

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPES = ['TV', 'Movie', 'OVA', 'Special', 'ONA'];
const MANGA_TYPES = ['Manga', 'Manhwa', 'Manhua', 'Novel', 'One-shot', 'Doujinshi'];
const MANGA_STATUS = [
  { value: 'Publishing', label: 'En publicación' },
  { value: 'Finished', label: 'Finalizado' },
  { value: 'On Hiatus', label: 'En pausa' },
];
const STATUS = [
  { value: 'Currently Airing', label: 'En emisión' },
  { value: 'Finished Airing', label: 'Finalizado' },
  { value: 'Not yet aired', label: 'Próximamente' },
];
const ORDER = [
  { value: 'popularity', label: 'Popularidad' },
  { value: 'score', label: 'Puntuación' },
  { value: 'members', label: 'Miembros' },
  { value: 'start_date', label: 'Fecha' },
  { value: 'title', label: 'Título' },
];

// ─── Filters ──────────────────────────────────────────────────────────────────

// `onKind` es el cambio entre anime y manga: forma parte de los filtros y va el primero.
const Filters = ({ value, onChange, kind = 'anime', onKind, genres: own }) => {

  const animeGenres = useSelector(state => state.genres);
  const genres = own ?? animeGenres;
  const manga = kind === 'manga';
  const { t } = useTranslation();

  const set = (key) => (next) => onChange({ ...value, [key]: next, page: 1 });

  return (
    <div className={`grid grid-cols-2 gap-3 ${onKind ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
      {onKind && <Select full label="Contenido" value={kind} onChange={onKind} data={KINDS} />}

      <Select
        full
        label={t('Genres')}
        value={value.genres ?? ''}
        onChange={set('genres')}
        placeholder="Todos"
        data={[
          { value: '', label: 'Todos' },
          ...genres.map((genre) => ({ value: genre.malId, label: genre.name })),
        ]}
      />

      <Select
        full
        label={t('Type')}
        value={value.type ?? ''}
        onChange={set('type')}
        placeholder="Todos"
        data={[{ value: '', label: 'Todos' }, ...(manga ? MANGA_TYPES : TYPES).map((type) => ({ value: type, label: type }))]}
      />

      <Select
        full
        label={t('Status')}
        value={value.status ?? ''}
        onChange={set('status')}
        placeholder="Todos"
        data={[{ value: '', label: 'Todos' }, ...(manga ? MANGA_STATUS : STATUS)]}
      />

      <Select
        full
        label="Orden"
        value={value.order_by ?? 'popularity'}
        onChange={set('order_by')}
        data={manga ? [...ORDER.slice(0, 1), { value: 'updated', label: 'Actualizados' }, ...ORDER.slice(1)] : ORDER}
      />
    </div>
  )
}

export default Filters
