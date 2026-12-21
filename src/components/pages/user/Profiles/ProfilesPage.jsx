import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import clsx from 'clsx'
import { accountThunk } from '../../../../store/slices/account.slice'
import auth_service from '../../../../services/auth.services'
import profiles from '../../../../services/profiles.services'
import useProfileSwitch from '../../../../../hooks/useProfileSwitch'
import { Button, Tag } from '../../../material'
import Avatar from '../../../shared/Avatar'
import Brand from '../../../shared/Brand'
import Icon from '../../../shared/Icon'
import ProfileDialog from './ProfileDialog'

// ─── Tile ─────────────────────────────────────────────────────────────────────

const Tile = ({ profile, manage, onClick }) => (
  <li>
    <button
      type="button"
      onClick={onClick}
      aria-label={manage ? `Editar ${profile.nickname}` : `Entrar como ${profile.nickname}`}
      className="group flex w-28 cursor-pointer flex-col items-center gap-3 outline-none sm:w-36"
    >
      <span className="relative">
        <Avatar
          src={profile.avatar}
          name={profile.nickname}
          size="size-24 sm:size-32"
          className="text-4xl transition-transform duration-300 ease-out-expo group-hover:scale-105 group-focus-visible:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-accent sm:text-5xl"
        />

        {manage && (
          <span className="cut-sm absolute inset-0 grid place-items-center bg-black/60 text-white">
            <Icon name="pencil" className="size-8" />
          </span>
        )}

        {profile.hasPin && !manage && (
          <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center bg-bg text-muted ring-1 ring-line" title="Protegido con PIN">
            <Icon name="lock" className="size-4" />
          </span>
        )}
      </span>

      <span className="flex max-w-full flex-col items-center gap-1.5">
        <span className="max-w-full truncate font-display text-sm font-semibold uppercase tracking-[0.08em] text-muted transition-colors group-hover:text-fg group-focus-visible:text-fg">
          {profile.nickname}
        </span>

        {profile.isKids && <Tag>Infantil</Tag>}
      </span>
    </button>
  </li>
)

// ─── ProfilesPage ─────────────────────────────────────────────────────────────

// "¿Quién está viendo?": elegir perfil, y (con "Administrar") crear, editar y eliminar. La muestra
// la puerta de perfiles al abrir la app con varios perfiles, y la ruta /profiles para administrarlos.
const ProfilesPage = ({ gate = false }) => {

  const account = useSelector((state) => state.account);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { choose, dialog, error } = useProfileSwitch();

  const [data, setData] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [manage, setManage] = React.useState(false);
  const [editing, setEditing] = React.useState(undefined);   // undefined = cerrado, null = nuevo, objeto = editar

  const load = React.useCallback(async () => {
    try {
      setData(await profiles.list());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  // Con el principal protegido y sin perfil elegido, el servidor no deja administrar hasta elegir uno.
  const locked = Boolean(account?.profileLocked);
  const kids = Boolean(account?.profile?.isKids) && !locked;
  const canManage = !locked && !kids;

  const list = data?.data ?? [];
  const room = data ? list.length < data.max : false;

  const saved = async () => {
    setEditing(undefined);
    await Promise.all([load(), dispatch(accountThunk())]);
  };

  const open = (profile) => (manage ? setEditing(profile) : choose(profile));

  const done = () => (gate ? setManage(false) : navigate('/'));

  return (
    <div className="isolate flex min-h-dvh flex-col items-center bg-bg px-4 py-8 text-fg">
      <Brand name="Zenkai" kanji={false} />

      <main className="flex w-full flex-1 flex-col items-center justify-center gap-10 py-10">
        <h1 className="text-center font-display text-3xl font-bold uppercase tracking-[0.1em] sm:text-4xl">
          {manage ? 'Administrar perfiles' : '¿Quién está viendo?'}
        </h1>

        {failed && (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-muted">No se pudieron cargar los perfiles.</p>
            <Button size="sm" color="soft" onClick={load}>Reintentar</Button>
          </div>
        )}

        {!data && !failed && <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" role="status" aria-label="Cargando" />}

        {data && (
          <ul className="flex flex-wrap items-start justify-center gap-6 sm:gap-10">
            {list.map((profile) => (
              <Tile key={profile.id} profile={profile} manage={manage} onClick={() => open(profile)} />
            ))}

            {manage && room && (
              <li>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  aria-label="Agregar perfil"
                  className="group flex w-28 cursor-pointer flex-col items-center gap-3 outline-none sm:w-36"
                >
                  <span className="cut-sm cut-dashed relative grid size-24 place-items-center text-muted transition-colors [--ring-color:var(--line)] [--t:1.5px] group-hover:text-accent-text group-hover:[--ring-color:var(--accent)] group-focus-visible:[--ring-color:var(--accent)] sm:size-32">
                    <Icon name="plus" className="size-10" />
                  </span>

                  <span className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-muted group-hover:text-fg">Agregar</span>
                </button>
              </li>
            )}
          </ul>
        )}

        {manage && data && !room && (
          <p className="max-w-sm text-center text-sm text-muted">
            Tu plan permite hasta {data.max} {data.max === 1 ? 'perfil' : 'perfiles'}.{' '}
            <Link to="/settings?seccion=subscription" className="text-accent-text hover:underline">Ver planes</Link>
          </p>
        )}

        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {canManage && data && (
            manage
              ? <Button onClick={done}>Listo</Button>
              : <Button color="outline" onClick={() => setManage(true)}>Administrar perfiles</Button>
          )}

          {!gate && !manage && <Button color="ghost" onClick={() => navigate('/')}>Volver</Button>}
        </div>
      </main>

      {gate && (
        <button
          type="button"
          onClick={() => auth_service.disconnect()}
          className={clsx('cursor-pointer text-xs text-muted transition-colors hover:text-fg')}
        >
          Cerrar sesión
        </button>
      )}

      {dialog}

      {editing !== undefined && (
        <ProfileDialog profile={editing} onClose={saved} onSaved={saved} />
      )}
    </div>
  )
}

export { ProfilesPage }
export default ProfilesPage
