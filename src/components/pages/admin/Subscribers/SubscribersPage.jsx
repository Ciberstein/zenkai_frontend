import React from 'react'
import { Tabs } from '../../../material'
import PageHeader from '../../../shared/PageHeader'
import SubscribersPanel from './partials/SubscribersPanel'
import CouponsPanel from './partials/CouponsPanel'

const TABS = [
  { value: 'subscribers', label: 'Suscriptores' },
  { value: 'coupons', label: 'Cupones' },
];

export const SubscribersPage = () => {

  const [tab, setTab] = React.useState('subscribers');

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <PageHeader
        eyebrow="Suscripciones"
        title="Suscriptores y cupones"
        description="Quién tiene plan y cuánto ingresa, y los códigos de descuento que se pueden escribir al pagar."
      />

      <Tabs items={TABS} value={tab} onChange={setTab} className="self-start" />

      {tab === 'subscribers' ? <SubscribersPanel /> : <CouponsPanel />}
    </div>
  )
}
