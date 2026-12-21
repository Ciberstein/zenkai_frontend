import React from 'react'
import { Button, Dialog, Input, Switch } from '../../../material'
import AvatarUploader from '../Settings/partials/AvatarUploader'
import profiles from '../../../../services/profiles.services'

const PIN = /^\d{4}$/;

const digits = (value) => value.replace(/\D/g, '').slice(0, 4);

// ─── ProfileDialog ────────────────────────────────────────────────────────────

// Crear un perfil (`profile` nulo) o editar uno: nombre, infantil, PIN y foto (la foto, al editar).
// Cambiar o quitar un PIN que ya existe pide el actual. Eliminar pide el PIN si lo tiene.
const ProfileDialog = ({ profile = null, onClose, onSaved }) => {

  const editing = Boolean(profile);

  const [current, setCurrent] = React.useState(profile);
  const [name, setName] = React.useState(profile?.nickname ?? '');
  const [kids, setKids] = React.useState(profile?.isKids ?? false);
  const [protect, setProtect] = React.useState(profile?.hasPin ?? false);
  const [pin, setPin] = React.useState('');
  const [currentPin, setCurrentPin] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [confirming, setConfirming] = React.useState(false);

  const hadPin = Boolean(current?.hasPin);
  const changingPin = protect && pin.length > 0;
  const removingPin = hadPin && !protect;

  const save = async (event) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) return setError('El nombre debe tener entre 2 y 24 caracteres.');
    if (protect && !hadPin && !PIN.test(pin)) return setError('Escribe un PIN de 4 dígitos.');
    if (changingPin && !PIN.test(pin)) return setError('El PIN debe tener 4 dígitos.');
    if ((changingPin || removingPin) && hadPin && !PIN.test(currentPin)) return setError('Escribe el PIN actual para cambiarlo o quitarlo.');

    const body = { nickname: name.trim(), isKids: kids };

    if (removingPin) Object.assign(body, { pin: null, currentPin });
    else if (changingPin) Object.assign(body, { pin, ...(hadPin ? { currentPin } : {}) });

    setSaving(true);

    try {
      if (editing) await profiles.update(current.id, body);
      else await profiles.create(body);

      await onSaved();
    } catch (err) {
      setError(profiles.describe(err).message);
      setSaving(false);
    }
  };

  return (
    <>
      <Dialog
        open
        onClose={() => !saving && onClose()}
        size="md"
        title={editing ? 'Editar perfil' : 'Agregar perfil'}
      >
        <form onSubmit={save} className="flex flex-col gap-5" noValidate>
          {editing && (
            <AvatarUploader
              profile={current}
              endpoint={profiles.avatarUrl(current.id)}
              onChange={(data) => setCurrent((previous) => ({ ...previous, ...data }))}
            />
          )}

          <Input
            label="Nombre"
            name="nickname"
            value={name}
            maxLength={24}
            autoFocus={!editing}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />

          {!profile?.isMain && (
            <div className="flex flex-col gap-1.5">
              <Switch checked={kids} onChange={setKids} label="Perfil infantil" />
              <p className="text-xs text-muted">No ve contenido +18 y no puede entrar a los ajustes de la cuenta.</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Switch checked={protect} onChange={setProtect} label="Proteger con PIN" />
              <p className="text-xs text-muted">Se pedirá un PIN de 4 dígitos al entrar a este perfil.</p>
            </div>

            {protect && (
              <Input
                label={hadPin ? 'Nuevo PIN (déjalo vacío para conservar el actual)' : 'PIN'}
                name="pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="••••"
                value={pin}
                onChange={(event) => setPin(digits(event.target.value))}
              />
            )}

            {hadPin && (changingPin || removingPin) && (
              <Input
                label="PIN actual"
                name="currentPin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="••••"
                value={currentPin}
                onChange={(event) => setCurrentPin(digits(event.target.value))}
              />
            )}
          </div>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <div className="flex items-center gap-2 border-t border-line pt-4">
            {editing && !profile.isMain && (
              <Button type="button" color="danger" size="sm" disabled={saving} onClick={() => setConfirming(true)}>Eliminar</Button>
            )}

            <div className="ml-auto flex gap-2">
              <Button type="button" color="ghost" size="sm" disabled={saving} onClick={onClose}>Cancelar</Button>
              <Button type="submit" size="sm" loading={saving}>{editing ? 'Guardar' : 'Crear'}</Button>
            </div>
          </div>
        </form>
      </Dialog>

      {confirming && (
        <DeleteDialog
          profile={current}
          onClose={() => setConfirming(false)}
          onDeleted={onSaved}
        />
      )}
    </>
  )
}

// ─── DeleteDialog ─────────────────────────────────────────────────────────────

// Avisa de lo que se pierde (lista, favoritos, historial) y pide el PIN si el perfil lo tiene.
const DeleteDialog = ({ profile, onClose, onDeleted }) => {

  const [usage, setUsage] = React.useState(null);
  const [pin, setPin] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    profiles.usage(profile.id).then(setUsage).catch(() => setUsage(null));
  }, [profile.id]);

  const remove = async () => {
    if (profile.hasPin && !PIN.test(pin)) return setError('Escribe el PIN del perfil.');

    setBusy(true);
    setError(null);

    try {
      await profiles.remove(profile.id, profile.hasPin ? pin : undefined);
      await onDeleted();
    } catch (err) {
      setError(profiles.describe(err).message);
      setBusy(false);
    }
  };

  return (
    <Dialog
      open
      onClose={() => !busy && onClose()}
      size="sm"
      title={`Eliminar «${profile.nickname}»`}
      actions={
        <>
          <Button color="ghost" size="sm" disabled={busy} onClick={onClose}>Cancelar</Button>
          <Button color="danger" size="sm" loading={busy} onClick={remove}>Eliminar perfil</Button>
        </>
      }
    >
      <p className="text-sm text-muted">
        Se borrarán para siempre su lista
        {usage ? ` (${usage.watchlist})` : ''}, sus favoritos
        {usage ? ` (${usage.favorites})` : ''} y su historial
        {usage ? ` (${usage.history})` : ''}. Esto no se puede deshacer.
      </p>

      {profile.hasPin && (
        <Input
          label="PIN del perfil"
          name="deletePin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          placeholder="••••"
          value={pin}
          onChange={(event) => setPin(digits(event.target.value))}
        />
      )}

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </Dialog>
  )
}

export default ProfileDialog
