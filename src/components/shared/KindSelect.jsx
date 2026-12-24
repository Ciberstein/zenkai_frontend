import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Select } from '../material'

export const KINDS = [{ value: 'anime', label: 'Anime' }, { value: 'manga', label: 'Manga' }];

// Anime y manga comparten las pantallas (biblioteca y catalogo): `?kind=manga` abre la de manga.
export const useKind = () => {
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') === 'manga' ? 'manga' : 'anime';
  const setKind = (value) => setParams(value === 'manga' ? { kind: 'manga' } : {}, { replace: true });
  return [kind, setKind];
};

const KindSelect = ({ value, onChange }) => (
  <div className="w-32">
    <Select data={KINDS} value={value} onChange={onChange} />
  </div>
)

export default KindSelect
