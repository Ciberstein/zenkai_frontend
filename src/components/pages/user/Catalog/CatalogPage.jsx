import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { catalogThunk } from '../../../../store/slices/catalog.slice'
import { Input, PosterGridSkeleton } from '../../../material'
import useDebounce from '../../../../../hooks/useDebounce'
import Pager from '../../../shared/Pager'
import PageHeader from '../../../shared/PageHeader'
import Filters from './partials/Filters'
import Grid from './partials/Grid'

// Con `adult` es la seccion +18: misma grilla y filtros, pero pide solo lo marcado como adulto.
export const CatalogPage = ({ adult = false }) => {

  const [params, setParams] = useSearchParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const catalog = useSelector(state => state.catalog);
  const loader = useSelector(state => state.loader);

  const [filters, setFilters] = React.useState(() => ({
    q: params.get('q') ?? '',
    genres: params.get('genres') ?? '',
    type: params.get('type') ?? '',
    status: params.get('status') ?? '',
    order_by: params.get('order_by') ?? 'popularity',
    sort: params.get('sort') ?? '',
    page: Math.max(1, Number(params.get('page')) || 1),
  }));

  // La seccion +18 tiene su propio buscador; el catalogo normal usa /search.
  const [query, setQuery] = React.useState(filters.q);
  const debounced = useDebounce(query);

  React.useEffect(() => {
    if (!adult || debounced.trim() === filters.q) return;
    setFilters((prev) => ({ ...prev, q: debounced.trim(), page: 1 }));
  }, [debounced]);

  // Los filtros viven en la URL para que la vista se pueda compartir y el boton
  // atras del navegador devuelva lo mismo.
  React.useEffect(() => {
    const clean = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    setParams(clean, { replace: true });
    dispatch(catalogThunk(adult ? { ...clean, adult: 'only' } : clean));
  }, [filters, adult]);

  const top = React.useRef(null);

  // Cambiar de pagina lleva al inicio de la grilla, no al de toda la pagina.
  const goTo = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    top.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={catalog.pagination?.total > 0
          ? `${adult ? 'Biblioteca +18 · ' : ''}${catalog.pagination.total.toLocaleString('es')} títulos`
          : (adult ? 'Biblioteca +18' : null)}
        title={adult ? 'Solo adultos' : t('Catalog')}
        description={adult ? 'Contenido explícito, en un sitio aparte del catálogo normal.' : null}
      />

      {adult && (
        <Input
          full
          size="lg"
          className="focus-within:border-line!"
          name="q"
          type="search"
          placeholder="Buscar en +18…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}

      <Filters value={filters} onChange={setFilters} />

      <div ref={top} className="scroll-mt-[calc(var(--nav-h)+1rem)]">
        {!catalog.data.length && !loader
          ? <PosterGridSkeleton />
          : <Grid items={catalog.data} />}
      </div>

      <Pager page={filters.page} pages={catalog.pagination?.pages ?? 1} onChange={goTo} />
    </div>
  )
}
