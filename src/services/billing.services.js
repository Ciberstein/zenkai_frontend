import api from "../api/axios";
import { API_ROUTES } from "../api/routes";

// Planes con precio y lo que da cada uno, mas lo que da la cuenta gratuita.
const plans = async () => (await api.get(`${API_ROUTES.PUBLIC}/plans`)).data;

// Direcciones de Stripe a las que hay que mandar al usuario: Checkout (contratar) y el portal
// (cambiar de plan, tarjeta, facturas, cancelar). Los errores los maneja quien llama.
const checkout = async (plan, interval) => (await api.post(`${API_ROUTES.USER}/billing/checkout`, { plan, interval })).data;
const portal = async () => (await api.post(`${API_ROUTES.USER}/billing/portal`)).data;

// Tarjeta y facturas, y cancelar / reanudar la renovacion (el acceso dura hasta el fin del periodo).
const overview = async () => (await api.get(`${API_ROUTES.USER}/billing/overview`)).data;
const cancel = async () => (await api.post(`${API_ROUTES.USER}/billing/cancel`)).data;
const resume = async () => (await api.post(`${API_ROUTES.USER}/billing/resume`)).data;

export default { plans, checkout, portal, overview, cancel, resume };
