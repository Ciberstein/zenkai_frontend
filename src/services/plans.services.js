import api from "../api/axios";
import { API_ROUTES } from "../api/routes";

const BASE = `${API_ROUTES.ADMIN}/plans`;

// Los importes viajan en centavos. Los errores los maneja la pantalla.
const list = async () => (await api.get(BASE)).data;
const update = async (code, prices) => (await api.put(`${BASE}/${code}`, prices)).data;

export default { list, update };
