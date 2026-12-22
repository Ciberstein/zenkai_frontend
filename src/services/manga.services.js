import { API_ROUTES } from "../api/routes";
import api from "../api/axios";

// Manga: catalogo y lector (publico) y biblioteca por perfil (con sesion). Sin store: cada pantalla
// guarda su propio estado, que aqui no se comparte entre paginas. Los errores se devuelven como
// `{ error: { status, code, message } }` para que el llamador distinga, por ejemplo, el limite diario.

const PUBLIC = `${API_ROUTES.PUBLIC}/manga`;
const USER = `${API_ROUTES.USER}/manga`;

const fail = (err) => ({
  error: {
    status: err.response?.status ?? 0,
    code: err.response?.data?.code ?? null,
    message: err.response?.data?.message ?? err.message,
  },
});

const wrap = (promise) => promise.then((res) => ({ data: res.data })).catch(fail);

// ─── Publico ─────────────────────────────────────────────────────────────────

const search = (params) => wrap(api.get(PUBLIC, { params }));
const genres = () => wrap(api.get(`${PUBLIC}/genres`));
const detail = (malId) => wrap(api.get(`${PUBLIC}/${malId}`));
const chapters = (malId) => wrap(api.get(`${PUBLIC}/${malId}/chapters`));
const chapter = (malId, number, language) => wrap(api.get(`${PUBLIC}/${malId}/chapters/${number}`, { params: language ? { language } : undefined }));
const recommendations = (malId) => wrap(api.get(`${PUBLIC}/${malId}/recommendations`));
const related = (malId) => wrap(api.get(`${PUBLIC}/${malId}/related`));
const comments = (malId) => wrap(api.get(`${PUBLIC}/${malId}/comments`));

// ─── Biblioteca ──────────────────────────────────────────────────────────────

const state = (malId) => wrap(api.get(`${USER}/state/${malId}`));
const list = (params) => wrap(api.get(`${USER}/list`, { params }));
const track = (malId, status) => wrap(api.post(`${USER}/list/${malId}`, { status }));
const untrack = (malId) => wrap(api.delete(`${USER}/list/${malId}`));
const favorites = (params) => wrap(api.get(`${USER}/favorites`, { params }));
const favorite = (malId) => wrap(api.post(`${USER}/favorites/${malId}`));
const unfavorite = (malId) => wrap(api.delete(`${USER}/favorites/${malId}`));
const rate = (malId, score) => wrap(api.post(`${USER}/ratings/${malId}`, { score }));
const comment = (malId, payload) => wrap(api.post(`${USER}/comments/${malId}`, payload));
const uncomment = (id) => wrap(api.delete(`${USER}/comments/${id}`));
const history = (params) => wrap(api.get(`${USER}/history`, { params }));
const resume = (limit = 12) => wrap(api.get(`${USER}/history/resume`, { params: { limit } }));
const progress = (payload) => wrap(api.post(`${USER}/history/progress`, payload));
const removeHistory = (id) => wrap(api.delete(`${USER}/history/${id}`));
const clearHistory = () => wrap(api.delete(`${USER}/history`));

const manga = {
  search, genres, detail, chapters, chapter, recommendations, related, comments,
  state, list, track, untrack, favorites, favorite, unfavorite, rate, comment, uncomment,
  history, resume, progress, removeHistory, clearHistory,
};

export default manga;
