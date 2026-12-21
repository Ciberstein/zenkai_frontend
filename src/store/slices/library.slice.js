import { createSlice } from '@reduxjs/toolkit';
import library_service from '../../services/library.services';

// Solo los malId de lo que el usuario ya tiene en su lista y en favoritos. Las
// tarjetas de cualquier pagina lo consultan para pintar sus botones sin pedir
// el estado de cada anime por separado.
const flip = (list, malId) =>
  list.includes(malId) ? list.filter((id) => id !== malId) : [...list, malId];

const librarySlice = createSlice({
  name: 'library',
  initialState: { watchlist: [], favorites: [] },
  reducers: {
    setLibraryIds: (state, action) => ({
      watchlist: action.payload?.watchlist ?? [],
      favorites: action.payload?.favorites ?? [],
    }),
    flipWatchlist: (state, action) => ({ ...state, watchlist: flip(state.watchlist, action.payload) }),
    flipFavorite: (state, action) => ({ ...state, favorites: flip(state.favorites, action.payload) }),
    clearLibraryIds: () => ({ watchlist: [], favorites: [] }),
  },
});

export const { setLibraryIds, flipWatchlist, flipFavorite, clearLibraryIds } = librarySlice.actions;

export default librarySlice.reducer;

export const libraryIdsThunk = () => async (dispatch) => {
  const res = await library_service.ids();
  if (res?.data) dispatch(setLibraryIds(res.data));
};

// Cambia al instante y deshace el cambio si el servidor no lo acepta.
export const toggleWatchlistThunk = (malId) => async (dispatch, getState) => {
  const tracked = getState().library.watchlist.includes(malId);
  dispatch(flipWatchlist(malId));

  const res = tracked
    ? await library_service.untrack(malId)
    : await library_service.track(malId, 'planned');

  if (!res) dispatch(flipWatchlist(malId));
};

export const toggleFavoriteThunk = (malId) => async (dispatch, getState) => {
  const favorited = getState().library.favorites.includes(malId);
  dispatch(flipFavorite(malId));

  const res = favorited
    ? await library_service.unfavorite(malId)
    : await library_service.favorite(malId);

  if (!res) dispatch(flipFavorite(malId));
};
