import React from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '../../../../material'
import auth_service from '../../../../../services/auth.services'
import { takeReturn } from '../../../../../utils/returnTo'
import DemoAccess from './DemoAccess'

const LoginForm = ({ onPending, onTwoFactor, notice = null }) => {

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();
  const [error, setError] = React.useState(null);

  const { t } = useTranslation();

  const onSubmit = async (credentials) => {
    setError(null);

    try {
      const res = await auth_service.login(credentials);

      // Cuenta con doble factor en un navegador desconocido: falta el codigo (aun no hay sesion).
      if (res.status === 202 && res.data?.twoFactor) {
        onTwoFactor(res.data.challenge);
        return;
      }

      // Recarga completa en vez de navigate: el contexto de sesion se resuelve
      // al montar, asi queda consistente en todo el arbol.
      window.location.assign(takeReturn() ?? '/');
    } catch (err) {
      const data = err.response?.data;

      // Credenciales correctas pero el correo sin verificar: el servidor ya envió un código nuevo.
      if (err.response?.status === 403 && data?.verify) {
        onPending({ email: data.email, sent: data.sent, wait: data.wait });
        return;
      }

      setError(data?.message ?? 'No se pudo iniciar sesión');
    }
  };

  // Pasa los datos de la cuenta de prueba al formulario, sin tener que copiarlos a mano.
  const fillDemo = ({ username, password }) => {
    setValue('identifier', username, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  return (
    <>
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {notice && !error && (
        <p role="status" className="border border-line bg-surface px-4 py-3 text-sm text-fg">{notice}</p>
      )}

      {error && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
          {error}
        </p>
      )}

      <Input
        full
        name="identifier"
        label="Email o usuario"
        register={{ function: register, errors: { function: errors, rules: { required: 'Campo obligatorio' } } }}
      />

      <Input
        full
        type="password"
        name="password"
        label="Contraseña"
        register={{ function: register, errors: { function: errors, rules: { required: 'Campo obligatorio' } } }}
      />

      <Button full size="lg" type="submit" loading={isSubmitting}>
        {t('Login')}
      </Button>
    </form>

    <DemoAccess onUse={fillDemo} />
    </>
  )
}

export default LoginForm
