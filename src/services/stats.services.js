import { API_ROUTES } from "../api/routes";
import api from "../api/axios";

// Metricas del panel de admin. Se piden al abrir la pagina y no se comparten con nadie mas, asi que
// no pasan por el store.
const activity = async (days) => (await api.get(`${API_ROUTES.ADMIN}/stats/activity`, { params: { days } })).data;
const catalog = async () => (await api.get(`${API_ROUTES.ADMIN}/stats/catalog`)).data;

// Estrenos que ya llegaron y siguen sin video (moderador y administrador).
const pending = async () => (await api.get(`${API_ROUTES.ADMIN}/anime/pending`)).data;

const stats = { activity, catalog, pending };

export default stats;
