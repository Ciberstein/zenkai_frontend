import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { accountThunk } from '../../../../../store/slices/account.slice'
import billing from '../../../../../services/billing.services'
import { Button, Dialog } from '../../../../material'
import { Status } from './Panel'
import PlanHero from './subscription/PlanHero'
import PlanCards from './subscription/PlanCards'
import BillingPanel from './subscription/BillingPanel'
import { date } from './subscription/subscription.util'

// ─── SubscriptionSection ──────────────────────────────────────────────────────

// Suscripcion: el plan actual arriba, el comparador de planes y, si se paga por Stripe, la
// facturacion. Los pagos van por Stripe (Checkout para contratar, portal para cambiar de plan o tarjeta).
export const SubscriptionSection = () => {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const account = useSelector((state) => state.account);
  const [catalog, setCatalog] = React.useState(null);
  const [interval, setInterval] = React.useState('month');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [overview, setOverview] = React.useState(null);
  const [confirm, setConfirm] = React.useState(false);

  const paid = params.get('pago');
  const stripePlan = account?.subscription?.source === 'stripe';

  React.useEffect(() => {
    billing.plans().then(setCatalog).catch(() => setCatalog({ data: [], free: null }));
  }, []);

  // Al volver de Checkout el plan lo activa el webhook de Stripe, que puede tardar unos segundos:
  // se vuelve a pedir la cuenta un par de veces hasta que aparezca.
  React.useEffect(() => {
    if (paid !== 'ok') return;

    const timers = [2000, 6000, 15000].map((delay) => setTimeout(() => dispatch(accountThunk()), delay));
    return () => timers.forEach(clearTimeout);
  }, [paid, dispatch]);

  React.useEffect(() => {
    if (!stripePlan) return;
    billing.overview().then(setOverview).catch(() => setOverview(null));
  }, [stripePlan]);

  // Cancelar / reanudar: se queda en la pagina y se refresca la cuenta.
  const change = async (request) => {
    setBusy(true);
    setError(null);

    try {
      await request();
      await dispatch(accountThunk());
      setConfirm(false);
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo cambiar la suscripción, inténtalo de nuevo');
    } finally {
      setBusy(false);
    }
  };

  // Checkout y portal: mandan al usuario a una pagina de Stripe.
  const go = async (request) => {
    setBusy(true);
    setError(null);

    try {
      window.location.assign((await request()).url);
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo abrir el pago, inténtalo de nuevo');
      setBusy(false);
    }
  };

  const portal = () => go(billing.portal);
  const showPlans = () => document.getElementById('planes')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      {paid === 'ok' && <Status tone="ok">Pago recibido. En unos segundos verás tu plan activo.</Status>}
      {paid === 'cancelado' && <Status>Has cancelado el pago, no se ha cobrado nada.</Status>}
      {error && <Status tone="error">{error}</Status>}

      <PlanHero
        subscription={account?.subscription}
        entitlements={account?.entitlements}
        onPortal={portal}
        onCancel={() => setConfirm(true)}
        onResume={() => change(billing.resume)}
        onPlans={showPlans}
        busy={busy}
      />

      {catalog?.data.length > 0 && catalog.free && (
        <PlanCards
          catalog={catalog}
          currentTier={account?.entitlements?.tier ?? 'free'}
          interval={interval}
          setInterval={setInterval}
          onChoose={(code) => go(() => billing.checkout(code, interval))}
          onSwitch={portal}
          subscribed={stripePlan && account?.subscription?.active}
          busy={busy}
        />
      )}

      {stripePlan && overview && <BillingPanel data={overview} onPortal={portal} busy={busy} />}

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="¿Cancelar la suscripción?"
        actions={(
          <>
            <Button color="soft" onClick={() => setConfirm(false)} disabled={busy}>Mantenerla</Button>
            <Button color="danger" onClick={() => change(billing.cancel)} disabled={busy}>Cancelar suscripción</Button>
          </>
        )}
      >
        <p className="text-sm text-muted">
          No se te volverá a cobrar. Conservas las ventajas hasta {date(account?.subscription?.currentPeriodEnd) ?? 'el final del periodo pagado'} y puedes reanudarla antes de esa fecha.
        </p>
      </Dialog>
    </>
  )
}

export default SubscriptionSection
