import { API_ROUTES } from "../api/routes";
import api from "../api/axios";

// Metricas del panel de admin. Se piden al abrir la pagina y no se comparten con nadie mas, asi que
// no pasan por el store.
const activity = async (days) => (await api.get(`${API_ROUTES.ADMIN}/stats/activity`, { params: { days } })).data;
const catalog = async () => (await api.get(`${API_ROUTES.ADMIN}/stats/catalog`)).data;

const stats = { activity, catalog };

export default stats;
