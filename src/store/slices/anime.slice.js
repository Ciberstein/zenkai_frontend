import { createSlice } from '@reduxjs/toolkit';
import { setLoad } from './loader.slice';
import appError from '../../utils/appError';
import api from '../../api/axios';
import { API_ROUTES } from '../../api/routes';

const animeSlice = createSlice({
  name: 'anime',
  initialState: null,
  reducers: {
    setAnime: (state, action) => action.payload,
  },
});

export const { setAnime } = animeSlice.actions;

export default animeSlice.reducer;

export const animeThunk = (malId) => async (dispatch) => {
  dispatch(setLoad(false));
  // Sin esto, mientras carga (o si falla) se vería la ficha del título anterior.
  dispatch(setAnime(null));
  const url = `${API_ROUTES.PUBLIC}/anime/${malId}`;
  await api
    .get(url)
    .then((res) => dispatch(setAnime(res.data)))
    .catch((err) => {
      // 404: no existe, o es de la biblioteca +18 y la cuenta no tiene acceso (el servidor no
      // lo distingue a proposito). Se marca como "bloqueado" para que la pagina vuelva al inicio.
      if (err.response?.status === 404) dispatch(setAnime({ mal_id: Number(malId), blocked: true }));
      else appError(err);
    })
    .finally(() => dispatch(setLoad(true)));
};

// Devuelve los datos en vez de guardarlos: solo los usa la ficha abierta y
// no vale la pena mantener otra rama del store viva entre navegaciones.
export const recommendationsThunk = (malId) => async () => {
  const url = `${API_ROUTES.PUBLIC}/anime/${malId}/recommendations`;
  return await api
    .get(url)
    .then((res) => res.data)
    .catch(() => []);
};

// Secuelas, precuelas, peliculas y demas entradas ligadas a la ficha.
export const relatedThunk = (malId) => async () => {
  const url = `${API_ROUTES.PUBLIC}/anime/${malId}/related`;
  return await api
    .get(url)
    .then((res) => res.data)
    .catch(() => []);
};
