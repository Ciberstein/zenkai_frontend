import React from 'react'
import { Button } from '../../../../material'
import demo_service from '../../../../../services/demo.services'

// Tiempo que falta, en palabras: «5 h 20 min», «12 min».
const remaining = (ms) => {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(minutes / 60);

  return hours ? `${hours} h ${String(minutes % 60).padStart(2, '0')} min` : `${minutes} min`;
};

// Cuenta de demostracion: sus datos van a la vista y un boton los pasa al formulario. La
// contrasena cambia sola cada cierto tiempo (y la cuenta vuelve a empezar de cero).
const DemoAccess = ({ onUse }) => {

  const [data, setData] = React.useState(null);
  const [now, setNow] = React.useState(() => Date.now());

  const load = React.useCallback(async () => setData(await demo_service.credentials()), []);

  React.useEffect(() => { load(); }, [load]);

  const left = data ? new Date(data.resetsAt).getTime() - now : 0;

  // El reloj avanza cada minuto; al llegar a cero se pide la contrasena nueva.
  React.useEffect(() => {
    if (!data) return;

    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [data]);

  React.useEffect(() => {
    if (data && left <= 0) {
      const timer = setTimeout(load, 5000);
      return () => clearTimeout(timer);
    }
  }, [data, left, load]);

  if (!data) return null;

  return (
    <div className="mt-6 border border-dashed border-line bg-surface px-4 py-4 text-sm">
      <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-fg">Cuenta de prueba</p>
      <p className="mt-1 text-muted">Entra sin registrarte. Cada cierto tiempo la contraseña cambia y la cuenta se reinicia.</p>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">Usuario</dt>
        <dd className="select-all font-mono text-fg">{data.username}</dd>
        <dt className="text-muted">Contraseña</dt>
        <dd className="select-all font-mono text-fg">{data.password}</dd>
      </dl>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted">{left > 0 ? `Cambia en ${remaining(left)}` : 'Actualizando…'}</span>
        <Button type="button" size="sm" color="outline" onClick={() => onUse(data)}>Usar</Button>
      </div>
    </div>
  )
}

export default DemoAccess
