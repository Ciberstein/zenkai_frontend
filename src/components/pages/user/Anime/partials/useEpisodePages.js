import React from 'react'
import api from '../../../../../api/axios'
import { API_ROUTES } from '../../../../../api/routes'
import useHideFiller from '../../../../../../hooks/useHideFiller'

export const PAGE_SIZE = 24;

// Los episodios de una serie de a una pagina (la pide el servidor), no todos de golpe: en las que
// tienen cientos, pintarlos juntos con sus miniaturas bloqueaba la web.
// `first` es el primer episodio de la serie (para "Ver ahora"), venga en la pagina que venga.
const useEpisodePages = (malId, auth) => {

  const [page, setPage] = React.useState(1);
  const [sort, setSort] = React.useState('asc');
  const [state, setState] = React.useState({ data: [], pagination: null, first: null, fillers: 0, loading: true });
  const [hideFiller, toggle] = useHideFiller();

  // Otra serie vuelve a empezar.
  React.useEffect(() => {
    setPage(1);
    setSort('asc');
    setState({ data: [], pagination: null, first: null, fillers: 0, loading: true });
  }, [malId]);

  React.useEffect(() => {
    let current = true;
    setState((prev) => ({ ...prev, loading: true }));

    api.get(`${API_ROUTES.PUBLIC}/anime/${malId}/episodes`, { params: { page, limit: PAGE_SIZE, sort, ...(hideFiller ? { filler: 'hide' } : {}) } })
      .then((res) => current && setState({ data: res.data.data, pagination: res.data.pagination, first: res.data.first, fillers: res.data.fillers ?? 0, loading: false }))
      // Un titulo sin sincronizar responde 404: la ficha se muestra, solo que sin episodios.
      .catch(() => current && setState({ data: [], pagination: null, first: null, fillers: 0, loading: false }));

    return () => { current = false; };
  }, [malId, page, sort, auth, hideFiller]);

  const toggleSort = () => {
    setSort((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  };

  const toggleFiller = () => {
    toggle();
    setPage(1);
  };

  return { ...state, page, setPage, sort, toggleSort, hideFiller, toggleFiller };
};

export default useEpisodePages;
