import { API_ROUTES } from "../api/routes";
import api from "../api/axios";

// Datos de la cuenta de demostracion que se muestran en el login. Si el servidor no la tiene
// (desactivada) responde 404 y simplemente no hay nada que mostrar.
const credentials = async () => {
  try {
    const res = await api.get(`${API_ROUTES.PUBLIC}/demo`);
    return res.data;
  } catch {
    return null;
  }
};

const demo = { credentials };

export default demo;
