import React from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { setProfile } from '../../../../../store/slices/account.slice'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { clearPrefs } from '../../../../../utils/player.util'
import { Button, Input, Select, Textarea } from '../../../../material'
import AvatarUploader from './AvatarUploader'
import { Panel, Status } from './Panel'

const BIO_MAX = 300;

const ProfileForm = () => {

  const account = useSelector(state => state.account);
  const languages = useSelector(state => state.languages);
  const dispatch = useDispatch();

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting, isDirty } } = useForm({
    values: account?.profile ?? {},
  });

  const [language, setLanguage] = React.useState(account?.profile?.language ?? 'es');
  const [saved, setSaved] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  const field = (rules = {}) => ({ function: register, errors: { function: errors, rules } });

  const changed = isDirty || language !== (account?.profile?.language ?? 'es');
  const bioLength = (watch('bio') ?? '').length;

  const onSubmit = async ({ nickname, bio }) => {
    setFailed(false);

    try {
      const res = await api.patch(`${API_ROUTES.USER}/profile`, { nickname, bio, language });

      // Si cambió el idioma, lo elegido a mano en el reproductor se olvida: el nuevo se nota ya.
      if (language !== account?.profile?.language) clearPrefs(['audio', 'captions']);
      dispatch(setProfile(res.data));
      reset(res.data);
      setSaved(true);
    } catch {
      setSaved(false);
      setFailed(true);
    }
  };

  const touch = (value) => {
    setLanguage(value);
    setSaved(false);
  };

  return (
    <>
      <Panel title="Foto de perfil" description="Es la imagen que ven los demás en tus comentarios y en tu perfil.">
        <AvatarUploader />
      </Panel>

      <form onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} className="contents">
        <Panel
          title="Información pública"
          description="Lo que otros usuarios pueden ver de ti."
          footer={
            <>
              {failed && <Status tone="error">No se pudo guardar, inténtalo de nuevo</Status>}
              {!failed && saved && !changed && <Status tone="ok">Perfil actualizado</Status>}
              {!failed && changed && <Status tone="dirty">Cambios sin guardar</Status>}

              <Button type="submit" loading={isSubmitting} disabled={!changed}>Guardar cambios</Button>
            </>
          }
        >
          <Input full name="nickname" label="Nombre público" maxLength={40} register={field()} />

          <div className="flex flex-col gap-1.5">
            <Textarea full name="bio" label="Bio" maxLength={BIO_MAX} register={field()} />
            <span className="self-end font-mono text-[11px] text-muted tnum">{bioLength}/{BIO_MAX}</span>
          </div>

          <Select
            full
            label="Idioma"
            value={language}
            onChange={touch}
            data={languages.map((item) => ({ value: item.code, label: item.name }))}
          />
        </Panel>
      </form>
    </>
  )
}

export default ProfileForm
