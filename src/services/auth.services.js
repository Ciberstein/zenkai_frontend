import appError from "../utils/appError";
import api from "../api/axios";
import profiles from "./profiles.services";

const disconnect = async () => {
  const url = '/api/v1/auth/logout';
  await api
    .post(url)
    .then(() => { profiles.forget(); location.reload(); })
    .catch((err) => appError(err))
};

const refresh = async () => {
  const url = `/api/v1/auth/refresh`;
  await api.post(url, {}, { withCredentials: true })
    .then((res) => console.log(res.data.message))
    .catch(async () => await disconnect())
};

const validate = async () => {
  let response = false;

  const url = '/api/v1/auth/validate';
  await api.post(url)
    .then((res) => response = res.data.auth)
    .catch((err) => appError(err))

  return response;
};

const login = async (credentials) => {
  const url = '/api/v1/auth/login';
  return await api.post(url, credentials);
};

// Segundo paso del login con doble factor: el reto que dio el login mas el codigo de la app (o uno de respaldo).
const loginTwoFactor = async (data) => await api.post('/api/v1/auth/login/2fa', data);

const register = async (credentials) => {
  const url = '/api/v1/auth/register';
  return await api.post(url, credentials);
};

// Confirma el correo con el código recibido y abre la sesión.
const verify = async (data) => await api.post('/api/v1/auth/verify', data);

const resend = async (email) => await api.post('/api/v1/auth/verify/resend', { email });

// Recuperar la contraseña: pedir el código por correo y cambiarla con él.
const recover = async (email) => await api.post('/api/v1/auth/recovery', { email });

const reset = async (data) => await api.post('/api/v1/auth/recovery/reset', data);

// Vincular una TV: la TV pide un codigo y lo consulta; el celular (con sesion) lo autoriza.
const tvCode = async () => await api.post('/api/v1/auth/tv/code');

const tvPoll = async (secret) => await api.post('/api/v1/auth/tv/poll', { secret });

const tvApprove = async (code) => await api.post('/api/v1/auth/tv/approve', { code });

const auth = { tvCode, tvPoll, tvApprove, disconnect, refresh, validate, login, loginTwoFactor, register, verify, resend, recover, reset };

export default auth;
