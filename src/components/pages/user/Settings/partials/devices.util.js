import React from 'react'

// Utilidades compartidas por sesiones y dispositivos de confianza.

const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

// «hace 5 minutos», «ayer», «ahora mismo».
export const ago = (date) => {
  const diff = (new Date(date).getTime() - Date.now()) / 1000;

  for (const [unit, seconds] of [['day', 86400], ['hour', 3600], ['minute', 60]]) {
    if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
  }

  return 'ahora mismo';
};

export const day = (date) =>
  new Date(date).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

// «Bogotá, Colombia · 181.x.x.x»; sin ubicacion, solo la IP.
export const place = ({ location, ip }) =>
  [location, ip].filter(Boolean).join(' · ') || 'Ubicación desconocida';

// Carga una lista al montar y la deja recargable. `null` mientras llega la primera respuesta.
export const useList = (fetcher) => {
  const [items, setItems] = React.useState(null);
  const [failed, setFailed] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      setItems(await fetcher());
      setFailed(false);
    } catch {
      setItems([]);
      setFailed(true);
    }
  }, [fetcher]);

  React.useEffect(() => { load(); }, [load]);

  return { items, failed, load };
};
