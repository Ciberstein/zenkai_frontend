import api from "../api/axios";
import { API_ROUTES } from "../api/routes";

const BASE = `${API_ROUTES.ADMIN}/billing`;

// Suscriptores y cupones (admin). Los importes van en centavos; los errores los maneja la pantalla.
const subscribers = async (params) => (await api.get(`${BASE}/subscribers`, { params })).data;
const coupons = async () => (await api.get(`${BASE}/coupons`)).data;
const createCoupon = async (data) => (await api.post(`${BASE}/coupons`, data)).data;
const deactivateCoupon = async (id) => (await api.delete(`${BASE}/coupons/${id}`)).data;

const stats = async () => (await api.get(`${BASE}/stats`)).data;

export default { stats, subscribers, coupons, createCoupon, deactivateCoupon };
