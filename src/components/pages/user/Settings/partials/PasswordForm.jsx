import React from 'react'
import { useForm } from 'react-hook-form'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Button, Input } from '../../../../material'
import Icon from '../../../../shared/Icon'
import { Panel, Status } from './Panel'
import clsx from 'clsx'

// Lo que pide el servidor, desglosado para ir marcando cada punto mientras se escribe.
const RULES = [
  { label: '8 caracteres como mínimo', test: (value) => value.length >= 8 },
  { label: 'Una letra minúscula', test: (value) => /[a-z]/.test(value) },
  { label: 'Una letra mayúscula', test: (value) => /[A-Z]/.test(value) },
  { label: 'Un número', test: (value) => /\d/.test(value) },
];

const PasswordForm = () => {

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const [message, setMessage] = React.useState(null);

  const field = (rules) => ({ function: register, errors: { function: errors, rules } });
  const typed = watch('password') ?? '';

  // El backend invalida todas las sesiones al cambiar la clave, asi que hay que
  // volver a entrar: se avisa antes de mandar al login.
  const onSubmit = async ({ current, password }) => {
    setMessage(null);

    try {
      await api.patch(`${API_ROUTES.USER}/account/password`, { current, password });
      setMessage({ ok: true, text: 'Contraseña actualizada, vuelve a iniciar sesión' });
      setTimeout(() => window.location.assign('/login'), 2000);
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message ?? 'No se pudo actualizar' });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="contents">
      <Panel
        title="Contraseña"
        description="Al cambiarla se cierra tu sesión en todos los dispositivos y tendrás que volver a entrar."
        footer={
          <>
            {message && <Status tone={message.ok ? 'ok' : 'error'}>{message.text}</Status>}
            <Button type="submit" color="danger" loading={isSubmitting}>Cambiar contraseña</Button>
          </>
        }
      >
        <Input
          full
          type="password"
          name="current"
          label="Contraseña actual"
          autoComplete="current-password"
          register={field({ required: 'Campo obligatorio' })}
        />

        <div className="flex flex-col gap-3">
          <Input
            full
            type="password"
            name="password"
            label="Nueva contraseña"
            autoComplete="new-password"
            register={field({
              required: 'Campo obligatorio',
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
                message: 'Mínimo 8 caracteres con mayúscula, minúscula y número',
              },
            })}
          />

          <ul aria-label="Requisitos de la contraseña" className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
            {RULES.map((rule) => {
              const met = rule.test(typed);

              return (
                <li key={rule.label} className={clsx('flex items-center gap-2 text-xs transition-colors', met ? 'text-fg' : 'text-muted')}>
                  <span
                    aria-hidden="true"
                    className={clsx('grid size-4 shrink-0 place-items-center rounded-full border transition-colors', met ? 'border-accent bg-accent text-accent-fg' : 'border-line')}
                  >
                    {met && <Icon name="check" className="size-3" strokeWidth={3} />}
                  </span>
                  {rule.label}
                  <span className="sr-only">{met ? '(cumplido)' : '(pendiente)'}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </Panel>
    </form>
  )
}

export default PasswordForm
