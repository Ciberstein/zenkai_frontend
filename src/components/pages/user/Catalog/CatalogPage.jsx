import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { catalogThunk } from '../../../../store/slices/catalog.slice'
import manga_service from '../../../../services/manga.services'
import { Input, PosterGridSkeleton } from '../../../material'
import useDebounce from '../../../../../hooks/useDebounce'
import Pager from '../../../shared/Pager'
import PageHeader from '../../../shared/PageHeader'
import { useKind } from '../../../shared/KindSelect'
import MangaCard from '../../../shared/MangaCard'
import NoData from '../../../shared/NoData'
import ResumeShelf from '../Manga/partials/ResumeShelf'
import Filters from './partials/Filters'
import Grid from './partials/Grid'
import clsx from 'clsx'

const EMPTY = { q: '', genres: '', type: '', status: '', order_by: 'popularity', sort: '', page: 1 };

// Anime y manga comparten el catalogo (`?kind=manga`). Con `adult` es la seccion +18: misma grilla y filtros,
// pero pide solo lo marcado como adulto, de uno y de otro.
export const CatalogPage = ({ adult = false }) => {

  const [params, setParams] = useSearchParams();
  const [kind, setKind] = useKind();
  const manga = kind === 'manga';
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

  // El buscador del anime normal es la pagina /search; el de manga y el de +18 estan aqui.
  const searchable = adult || manga;
  const [query, setQuery] = React.useState(filters.q);
  const debounced = useDebounce(query);

  // La barra de arriba busca navegando a esta misma pantalla con `?q=`: se aplica aunque ya estuvieras en ella.
  const urlQuery = params.get('q') ?? '';

  React.useEffect(() => {
    if (urlQuery === filters.q) return;
    setFilters((prev) => ({ ...prev, q: urlQuery, page: 1 }));
    setQuery(urlQuery);
  }, [urlQuery]);

  React.useEffect(() => {
    if (!searchable || debounced.trim() === filters.q) return;
    setFilters((prev) => ({ ...prev, q: debounced.trim(), page: 1 }));
  }, [debounced]);

  const [genres, setGenres] = React.useState([]);
  const [result, setResult] = React.useState({ data: [], pagination: null, loading: true, error: null });

  React.useEffect(() => {
    if (manga && !genres.length) manga_service.genres().then((res) => { if (res.data) setGenres(res.data); });
  }, [manga]);

  // Los filtros viven en la URL para que la vista se pueda compartir y el boton
  // atras del navegador devuelva lo mismo.
  React.useEffect(() => {
    const clean = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    setParams(manga ? { ...clean, kind: 'manga' } : clean, { replace: true });

    if (!manga) {
      dispatch(catalogThunk(adult ? { ...clean, adult: 'only' } : clean));
      return undefined;
    }

    let current = true;
    setResult((prev) => ({ ...prev, loading: true }));

    manga_service.search(adult ? { ...clean, adult: 'only' } : clean).then((res) => {
      if (!current) return;
      setResult(res.data
        ? { data: res.data.data, pagination: res.data.pagination, loading: false, error: null }
        : { data: [], pagination: null, loading: false, error: res.error.message });
    });

    return () => { current = false; };
  }, [filters, adult, kind]);

  // Los tipos, estados y generos de uno no valen para el otro: al cambiar se parte de cero.
  const changeKind = (value) => {
    setFilters(EMPTY);
    setQuery('');
    setKind(value);
  };

  const top = React.useRef(null);

  // Cambiar de pagina lleva al inicio de la grilla, no al de toda la pagina.
  const goTo = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    top.current?.scrollIntoView({ block: 'start' });
  };

  const total = (manga ? result.pagination : catalog.pagination)?.total ?? 0;
  const pages = (manga ? result.pagination : catalog.pagination)?.pages ?? 1;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={total > 0
          ? `${adult ? 'Biblioteca +18 · ' : ''}${total.toLocaleString('es')} ${manga ? 'obras' : 'títulos'}`
          : (adult ? 'Biblioteca +18' : null)}
        title={adult ? 'Solo adultos' : t('Catalog')}
        description={adult ? 'Contenido explícito, en un sitio aparte del catálogo normal.' : null}
      />

      {manga && !adult && <ResumeShelf />}

      {/* En +18 la barra de arriba ya busca aqui; esta solo queda en el movil, donde esa barra no se muestra. */}
      {searchable && (
        <Input
          full
          size="lg"
          className={clsx('focus-within:border-line!', adult && 'md:hidden')}
          name="q"
          type="search"
          placeholder={adult ? 'Buscar en +18…' : 'Buscar manga por título o autor…'}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}

      <Filters value={filters} onChange={setFilters} kind={kind} onKind={changeKind} genres={manga ? genres : undefined} />

      <div ref={top} className="scroll-mt-[calc(var(--nav-h)+1rem)]">
        {manga ? (
          result.loading && !result.data.length ? <PosterGridSkeleton /> : result.error ? (
            <NoData message={result.error} />
          ) : !result.data.length ? (
            <NoData message="Prueba con otros filtros" />
          ) : (
            <div className={clsx('stagger grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6', result.loading && 'opacity-50')}>
              {result.data.map((item) => <MangaCard key={item.malId} manga={item} />)}
            </div>
          )
        ) : !catalog.data.length && !loader
          ? <PosterGridSkeleton />
          : <Grid items={catalog.data} />}
      </div>

      <Pager page={filters.page} pages={pages} onChange={goTo} />
    </div>
  )
}
