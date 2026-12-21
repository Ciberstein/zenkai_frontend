import { createSlice } from '@reduxjs/toolkit';
import { setLoad } from './loader.slice';
import appError from '../../utils/appError';
import api from '../../api/axios';
import { API_ROUTES } from '../../api/routes';

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: { data: [], pagination: null },
  reducers: {
    setCatalog: (state, action) => action.payload,
  },
});

export const { setCatalog } = catalogSlice.actions;

export default catalogSlice.reducer;

// Una pagina cada vez (la pide el servidor): el DOM no crece con cada pagina que se visita.
export const catalogThunk = (filters = {}) => async (dispatch) => {
  dispatch(setLoad(false));

  const url = `${API_ROUTES.PUBLIC}/anime`;
  await api
    .get(url, { params: filters })
    .then((res) => dispatch(setCatalog(res.data)))
    .catch((err) => appError(err))
    .finally(() => dispatch(setLoad(true)));
};
