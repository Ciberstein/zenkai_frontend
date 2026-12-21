import React from 'react'
import PasswordForm from './PasswordForm'
import TwoFactorPanel from './TwoFactorPanel'
import TrustedDevicesPanel from './TrustedDevicesPanel'
import SessionsPanel from './SessionsPanel'

// Seguridad: de lo que protege el acceso (doble factor, dispositivos de confianza) a lo que
// muestra y cierra lo ya abierto (sesiones), y al final la contrasena.
const SecuritySection = () => (
  <>
    <TwoFactorPanel />
    <TrustedDevicesPanel />
    <SessionsPanel />
    <PasswordForm />
  </>
)

export default SecuritySection
