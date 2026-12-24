import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { catalogThunk } from '../../../../store/slices/catalog.slice'
import { PosterGridSkeleton } from '../../../material'
import PageHeader from '../../../shared/PageHeader'
import NoData from '../../../shared/NoData'
import Grid from '../Catalog/partials/Grid'

// La unica barra de busqueda es la de la navbar: esta pantalla solo muestra los resultados de `?q=`.
export const SearchPage = () => {

  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim();

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const catalog = useSelector(state => state.catalog);
  const loader = useSelector(state => state.loader);

  React.useEffect(() => {
    if (q) dispatch(catalogThunk({ q, limit: 24 }));
  }, [q]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t('Search')} description={q ? `Resultados para “${q}”.` : 'Busca por título en español, inglés o japonés.'} />

      {!q ? (
        <NoData message="Escribe un título en la barra de búsqueda de arriba" />
      ) : (
        !catalog.data.length && !loader
          ? <PosterGridSkeleton count={6} />
          : <Grid items={catalog.data} />
      )}
    </div>
  )
}
