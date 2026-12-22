import { darkThunk } from './store/slices/dark.slice'
import { Navigate, Route, Routes } from 'react-router-dom'
import { User, Admin, Auth } from './components/pages'
import { BrowserRouter as Router } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { configThunk } from './store/slices/config.slice'
import { genresThunk } from './store/slices/genres.slice'
import Protected from './routes';
import ScrollToTop from './components/shared/ScrollToTop'
import ProfileGate from './components/shared/ProfileGate'
import React from 'react'
import './App.css'
import i18n from '../i18n'


function App() {

  const dark = useSelector((state) => state.dark);
  const dispatch = useDispatch();

  React.useEffect(() => {
    const lang = localStorage.getItem('lang') ?? 'es';
    localStorage.setItem('lang', lang);
    i18n.changeLanguage(lang);
  }, []);

  React.useEffect(() => {
    dispatch(configThunk());
    dispatch(genresThunk());
  }, []);

  // El tema ya no pasa por ningun proveedor: `darkThunk` alterna la clase en
  // <html> y los tokens CSS hacen el resto.
  React.useEffect(() => {
    dispatch(darkThunk());
  }, [dark]);

  return (
    <Router>
      <ScrollToTop />

      <ProfileGate>
      <Routes>

        {/* Auth routes */}
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/login" element={<Auth.Pages.Login />} />
        <Route path="/register" element={<Auth.Pages.Register />} />
        <Route path="/recovery" element={<Auth.Pages.Recovery />} />

        {/* Catalog routes (publicas) */}
        <Route path="/" element={<Protected.User />} >
          <Route index element={<User.Pages.Home />} />
          <Route path="/catalog" element={<User.Pages.Catalog />} />
          <Route path="/adult" element={<User.Pages.Adult />} />
          <Route path="/search" element={<User.Pages.Search />} />
          <Route path="/seasons/:year?/:season?" element={<User.Pages.Seasons />} />
          <Route path="/schedule" element={<User.Pages.Schedule />} />
          <Route path="/anime/:malId" element={<User.Pages.Anime />} />
          <Route path="/manga" element={<Navigate to="/catalog?kind=manga" replace />} />
          <Route path="/manga/:malId" element={<User.Pages.Manga />} />
          <Route path="/profile/:id?" element={<Navigate to="/watchlist" replace />} />
        </Route>

        {/* Perfiles: elegir y administrar, a pantalla completa */}
        <Route path="/profiles" element={<Protected.Profiles />} />

        {/* Reproductor: marco propio a pantalla completa */}
        <Route path="/" element={<Protected.Watch />} >
          <Route path="/watch/:malId/:number" element={<User.Pages.Watch />} />
          <Route path="/manga/:malId/read/:number" element={<User.Pages.MangaReader />} />
        </Route>

        {/* Library routes (requieren sesion) */}
        <Route path="/" element={<Protected.Private />} >
          <Route path="/watchlist" element={<User.Pages.Watchlist />} />
          <Route path="/favorites" element={<User.Pages.Favorites />} />
          <Route path="/history" element={<User.Pages.History />} />
          <Route path="/manga/library/:tab?" element={<Navigate to="/watchlist?kind=manga" replace />} />
          <Route path="/settings" element={<User.Pages.Settings />} />
          <Route path="/tv" element={<User.Pages.Link />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<Protected.Admin />} >
          <Route index element={<Admin.Pages.Home />} />
          <Route path="/admin/catalog" element={<Admin.Pages.Catalog />} />
          <Route path="/admin/catalog/:id" element={<Admin.Pages.Episodes />} />
          <Route path="/admin/manga" element={<Navigate to="/admin/catalog?kind=manga" replace />} />
          <Route path="/admin/manga/:id" element={<Admin.Pages.MangaChapters />} />
          <Route path="/admin/comments" element={<Admin.Pages.Comments />} />

          <Route element={<Protected.AdminOnly />} >
            <Route path="/admin/accounts" element={<Admin.Pages.Accounts />} />
            <Route path="/admin/jobs" element={<Admin.Pages.Jobs />} />
            <Route path="/admin/plans" element={<Admin.Pages.Plans />} />
            <Route path="/admin/subscribers" element={<Admin.Pages.Subscribers />} />
            <Route path="/admin/logs" element={<Admin.Pages.Logs />} />
            <Route path="/admin/settings" element={<Admin.Pages.Settings />} />
          </Route>
        </Route>

      </Routes>
      </ProfileGate>
    </Router>
  );
}

export default App
