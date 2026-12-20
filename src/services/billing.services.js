import api from "../api/axios";
import { API_ROUTES } from "../api/routes";

// Planes con precio y lo que da cada uno, mas lo que da la cuenta gratuita.
const plans = async () => (await api.get(`${API_ROUTES.PUBLIC}/plans`)).data;

export default { plans };
