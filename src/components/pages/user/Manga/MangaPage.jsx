import React from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Context } from '../../../../context'
import manga_service from '../../../../services/manga.services'
import Rail from '../../../shared/Rail'
import MangaCard from '../../../shared/MangaCard'
import MangaHeader from './partials/MangaHeader'
import ChapterList from './partials/ChapterList'
import MangaComments from './partials/MangaComments'
import { pickLanguage, rememberLanguage } from '../../../../utils/manga.util'

// A donde lleva el boton principal: el capitulo que se dejo a medias; si no, el siguiente al ultimo leido; si no,
// el primero. Solo entran los que este lector puede abrir (los de acceso adelantado quedan fuera).
const target = (chapters) => {   // `chapters`: los del idioma elegido
  const open = chapters.filter((chapter) => !chapter.early);
  if (!open.length) return null;

  const started = open.filter((chapter) => chapter.history);
  if (!started.length) return { number: open[0].number, language: open[0].language, resume: false, page: 1 };

  const unfinished = started.filter((chapter) => !chapter.history.completed);
  if (unfinished.length) {
    const chapter = unfinished[unfinished.length - 1];
    return { number: chapter.number, language: chapter.language, resume: true, page: chapter.history.page };
  }

  const last = started[started.length - 1];
  const next = open.find((chapter) => chapter.number > last.number);
  return { number: (next ?? last).number, language: (next ?? last).language, resume: Boolean(next), page: 1 };
};

export const MangaPage = () => {

  const { malId } = useParams();
  const { auth } = React.useContext(Context.Auth);

  const [manga, setManga] = React.useState(null);
  const [blocked, setBlocked] = React.useState(false);
  const [chapters, setChapters] = React.useState([]);
  const [loadingChapters, setLoadingChapters] = React.useState(true);
  const [language, setLanguage] = React.useState(null);
  const [library, setLibrary] = React.useState(null);
  const [recommendations, setRecommendations] = React.useState([]);
  const [related, setRelated] = React.useState([]);

  React.useEffect(() => {
    let current = true;

    setManga(null);
    setBlocked(false);
    setChapters([]);
    setLoadingChapters(true);
    setRecommendations([]);
    setRelated([]);

    manga_service.detail(malId).then((res) => {
      if (!current) return;
      if (res.error) { setBlocked(true); return; }
      setManga(res.data);
    });

    manga_service.chapters(malId).then((res) => {
      if (!current) return;
      const list = res.data ?? [];
      setChapters(list);
      setLanguage(pickLanguage([...new Set(list.map((chapter) => chapter.language))]));
      setLoadingChapters(false);
    });

    manga_service.recommendations(malId).then((res) => { if (current && res.data) setRecommendations(res.data); });
    manga_service.related(malId).then((res) => { if (current && res.data) setRelated(res.data); });

    return () => { current = false; };
  }, [malId, auth]);

  // Lo que ya tiene guardado este perfil: sin esto el boton siempre arranca en "Añadir a mi lista".
  React.useEffect(() => {
    setLibrary(null);
    if (!auth) return;

    let current = true;
    manga_service.state(malId).then((res) => {
      if (!current || !res.data) return;
      setLibrary({ status: res.data.tracked ? res.data.status : null, favorited: res.data.favorited, score: res.data.score });
    });

    return () => { current = false; };
  }, [malId, auth]);

  const onStatus = async (value) => {
    if (value === '__remove') {
      await manga_service.untrack(malId);
      setLibrary((prev) => ({ ...prev, status: null }));
      return;
    }

    const res = await manga_service.track(malId, value);
    if (!res.error) setLibrary((prev) => ({ ...prev, status: value }));
  };

  const onFavorite = async () => {
    const res = library.favorited ? await manga_service.unfavorite(malId) : await manga_service.favorite(malId);
    if (!res.error) setLibrary((prev) => ({ ...prev, favorited: !prev.favorited }));
  };

  const onScore = async (value) => {
    const res = await manga_service.rate(malId, value);
    if (!res.error) setLibrary((prev) => ({ ...prev, score: Number(value) }));
  };

  // Una obra que el servidor niega (+18 sin rol, perfil infantil) o que no existe: se vuelve al catalogo sin mas.
  if (blocked) return <Navigate to="/manga" replace />;
  if (!manga) return null;

  const languages = [...new Map(chapters.map((chapter) => [chapter.language, { code: chapter.language, label: chapter.languageLabel }])).values()].sort((a, b) => a.code.localeCompare(b.code));
  const inLanguage = chapters.filter((chapter) => chapter.language === language);
  const onLanguage = (code) => { rememberLanguage(code); setLanguage(code); };

  const render = (item) => <MangaCard manga={item} subtitle={item.relation ?? undefined} />;

  return (
    <div className="flex flex-col gap-14">
      <MangaHeader
        manga={manga}
        auth={auth}
        library={library}
        read={target(inLanguage)}
        onStatus={onStatus}
        onFavorite={onFavorite}
        onScore={onScore}
      />

      <ChapterList malId={malId} chapters={inLanguage} loading={loadingChapters} languages={languages} language={language} onLanguage={onLanguage} />

      <Rail title="Relacionados" items={related} render={render} />
      <Rail title="Recomendados" items={recommendations} render={render} />

      <MangaComments malId={malId} auth={auth} chapters={inLanguage} all={chapters} />
    </div>
  )
}
