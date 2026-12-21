import api from '../api/axios';
import { API_ROUTES } from '../api/routes';

const base = `${API_ROUTES.USER}/profiles`;

// Perfiles de la cuenta: `data` (con `active` y `hasPin`), el activo y cuantos admite el plan.
const list = async () => (await api.get(base)).data;

const create = async (data) => (await api.post(base, data)).data;

// `pin` y `currentPin` solo viajan para cambiar o quitar el PIN.
const update = async (id, data) => (await api.patch(`${base}/${id}`, data)).data;

const remove = async (id, pin) => (await api.delete(`${base}/${id}`, { data: { pin } })).data;

// Deja elegido el perfil en este navegador (el servidor pide el PIN si hace falta).
const select = async (id, pin) => (await api.post(`${base}/${id}/select`, { pin })).data;

const usage = async (id) => (await api.get(`${base}/${id}/usage`)).data;

const avatarUrl = (id) => `${base}/${id}/avatar`;

// ─── Perfil elegido en este dispositivo ───────────────────────────────────────

// Se recuerda por dispositivo (no por pestana) para no volver a preguntar en cada una; se olvida al
// cerrar sesion. Va ligado a la cuenta: si entra otra en el mismo navegador, vuelve a preguntar.
const KEY = 'zk_profile_chosen';

const remember = (accountId) => {
  try { localStorage.setItem(KEY, String(accountId)); } catch { /* sin storage */ }
};

const chosen = (accountId) => {
  try { return localStorage.getItem(KEY) === String(accountId); } catch { return true; }
};

const forget = () => {
  try { localStorage.removeItem(KEY); } catch { /* sin storage */ }
};

// Codigo y texto en espanol de un error del servidor.
const MESSAGES = {
  PIN_REQUIRED: 'Este perfil está protegido con PIN.',
  PIN_WRONG: 'PIN incorrecto.',
  PIN_LOCKED: 'Demasiados intentos. Prueba de nuevo en unos minutos.',
  PROFILE_LIMIT: 'Tu plan no permite más perfiles.',
};

const describe = (err) => {
  const code = err.response?.data?.code ?? null;
  const message = err.response?.data?.message ?? '';

  return {
    code,
    message: MESSAGES[code]
      ?? (/already have a profile/i.test(message) ? 'Ya tienes un perfil con ese nombre.'
        : /between \d+ and \d+/i.test(message) ? 'El nombre debe tener entre 2 y 24 caracteres.'
          : /main profile cannot be deleted/i.test(message) ? 'El perfil principal no se puede eliminar.'
            : 'No se pudo completar la acción. Inténtalo de nuevo.'),
  };
};

export default { list, create, update, remove, select, usage, avatarUrl, remember, chosen, forget, describe };
