import api from "../api/axios";
import { API_ROUTES } from "../api/routes";

const BASE = `${API_ROUTES.USER}/account`;

// Sesiones abiertas y dispositivos de confianza. Los errores los maneja cada panel (mensaje en pantalla),
// por eso aqui no se atrapan.
const sessions = async () => (await api.get(`${BASE}/sessions`)).data;
const closeSession = async (id) => (await api.delete(`${BASE}/sessions/${id}`)).data;
const closeOthers = async () => (await api.delete(`${BASE}/sessions`)).data;

const devices = async () => (await api.get(`${BASE}/trusted-devices`)).data;
const trustThis = async () => (await api.post(`${BASE}/trusted-devices`)).data;
const forget = async (id) => (await api.delete(`${BASE}/trusted-devices/${id}`)).data;

// Doble factor: pedir el secreto, confirmarlo con un codigo (devuelve los codigos de respaldo) y desactivarlo.
const setup = async () => (await api.post(`${BASE}/2fa/setup`)).data;
const enable = async (code) => (await api.post(`${BASE}/2fa/enable`, { code })).data;
const disable = async (data) => (await api.post(`${BASE}/2fa/disable`, data)).data;

export default { sessions, closeSession, closeOthers, devices, trustThis, forget, setup, enable, disable };
