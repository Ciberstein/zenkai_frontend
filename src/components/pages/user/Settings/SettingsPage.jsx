import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { languagesThunk } from '../../../../store/slices/languages.slice'
import Avatar from '../../../shared/Avatar'
import Icon from '../../../shared/Icon'
import PageHeader from '../../../shared/PageHeader'
import ProfileForm from './partials/ProfileForm'
import SecuritySection from './partials/SecuritySection'
import PlayerForm from './partials/PlayerForm'
import NotificationsForm from './partials/NotificationsForm'
import SubscriptionSection from './partials/SubscriptionSection'

// ─── Secciones ────────────────────────────────────────────────────────────────

const SECTIONS = [
  { value: 'profile', icon: 'user', Form: ProfileForm },
  { value: 'player', icon: 'captions', Form: PlayerForm },
  { value: 'notifications', icon: 'bell', Form: NotificationsForm },
  { value: 'subscription', icon: 'star', Form: SubscriptionSection },
  { value: 'security', icon: 'lock', Form: SecuritySection },
];

// ─── SettingsPage ─────────────────────────────────────────────────────────────

// Ajustes de la cuenta: un menu de secciones a la izquierda (en movil, una tira
// horizontal) y a la derecha los paneles de la seccion elegida. La seccion vive en
// la URL (?seccion=), asi se puede enlazar y sobrevive a recargar.
export const SettingsPage = () => {

  const [params, setParams] = useSearchParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const account = useSelector((state) => state.account);

  React.useEffect(() => {
    dispatch(languagesThunk());
  }, []);

  const labels = {
    profile: t('Profile'),
    player: 'Reproductor',
    notifications: 'Avisos',
    subscription: 'Suscripción',
    security: 'Seguridad',
  };

  // Un perfil infantil no administra la cuenta: ni suscripcion ni seguridad.
  const sections = account?.profile?.isKids
    ? SECTIONS.filter((section) => !['subscription', 'security'].includes(section.value))
    : SECTIONS;

  const current = sections.find((section) => section.value === params.get('seccion')) ?? sections[0];
  const { Form } = current;

  const choose = (value) => setParams(value === sections[0].value ? {} : { seccion: value }, { replace: true });

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <PageHeader eyebrow="Tu cuenta" title={t('Settings')} />

      <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
          <div className="hidden items-center gap-3 border-b border-line pb-4 lg:flex">
            <Avatar src={account?.profile?.avatar} name={account?.profile?.nickname ?? account?.username} size="size-11" />

            <div className="flex min-w-0 flex-col">
              <p className="truncate text-sm font-semibold">{account?.profile?.nickname || account?.username}</p>
              {account?.username && <p className="truncate font-mono text-[11px] text-muted">@{account.username}</p>}
            </div>
          </div>

          <nav aria-label="Secciones de ajustes" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {sections.map((section) => {
              const active = section.value === current.value;

              return (
                <button
                  key={section.value}
                  type="button"
                  onClick={() => choose(section.value)}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'cut-xs relative flex shrink-0 cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left font-display text-sm font-semibold uppercase tracking-[0.08em] transition-colors duration-200',
                    active ? 'bg-accent text-accent-fg' : 'text-muted hover:bg-surface hover:text-fg',
                  )}
                >
                  <Icon name={section.icon} className="size-4.5" />
                  {labels[section.value]}
                </button>
              )
            })}
          </nav>
        </aside>

        <div key={current.value} className={clsx('flex min-w-0 animate-fade-up flex-col gap-6', current.value === 'subscription' ? 'max-w-5xl' : 'max-w-3xl')}>
          <Form />
        </div>
      </div>
    </div>
  )
}
