// Textos y calculos de la seccion de suscripcion (fuera de los componentes para no mezclar
// helpers con JSX).

export const TIERS = { free: 'Gratis', premium: 'Premium', premium_plus: 'Premium +18' };

export const STATUS = {
  active: 'Activa',
  trialing: 'En prueba',
  past_due: 'Pago pendiente',
  canceled: 'Cancelada',
  expired: 'Caducada',
};

export const date = (value, month = 'long') =>
  (value ? new Date(value).toLocaleDateString('es', { day: 'numeric', month, year: 'numeric' }) : null);

// Los importes viajan en la unidad menor de la moneda (centavos).
export const money = (amount, currency, digits = 2) =>
  new Intl.NumberFormat('es', { style: 'currency', currency: String(currency ?? 'usd').toUpperCase(), minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount / 100);

// Ventajas en el orden en que se ensenan. `icon` es un nombre de Icon.
export const benefits = (entitlements) => [
  { icon: 'monitor', label: entitlements.maxHeight ? `Calidad hasta ${entitlements.maxHeight}p` : 'Máxima resolución', on: !entitlements.maxHeight, note: entitlements.maxHeight ? 'Sube a Premium para más' : null },
  { icon: 'shield', label: 'Sin anuncios', on: !entitlements.ads },
  { icon: 'star', label: 'Mejora con IA', on: entitlements.ai },
  { icon: 'book', label: entitlements.chaptersPerDay ? `Manga: ${entitlements.chaptersPerDay} capítulos nuevos al día` : 'Manga sin límite diario', on: !entitlements.chaptersPerDay, note: entitlements.chaptersPerDay ? 'Sube a Premium para leer sin límite' : null },
  { icon: 'star', label: 'Manga: acceso adelantado', on: entitlements.early },
  { icon: 'lock', label: 'Contenido +18', on: entitlements.adult },
];

// Cuanto del periodo actual ha pasado (0-1) y dias que quedan. El periodo se deduce del intervalo.
export const period = (subscription) => {
  if (!subscription?.currentPeriodEnd) return null;

  const end = new Date(subscription.currentPeriodEnd).getTime();
  const length = (subscription.interval === 'year' ? 365 : 30) * 86_400_000;
  const left = Math.max(end - Date.now(), 0);

  return { days: Math.ceil(left / 86_400_000), progress: Math.min(Math.max(1 - left / length, 0), 1) };
};

// Ahorro del plan anual frente a pagar 12 meses sueltos, en %.
export const saving = (plan) =>
  plan.monthlyAmount && plan.yearlyAmount ? Math.round((1 - plan.yearlyAmount / (plan.monthlyAmount * 12)) * 100) : 0;
