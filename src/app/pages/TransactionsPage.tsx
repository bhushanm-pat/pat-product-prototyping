/**
 * TransactionsPage
 *
 * Logged-in SC-mode transaction history mock. MegaBonanza production delegates
 * this route to a remote payment module; this sandbox keeps the route live with
 * production-shaped mobile content.
 */

import { useMemo, useState } from 'react'

import { useBrandSlot } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'

type TransactionTab = 'purchases' | 'redemptions'

interface TransactionRecord {
  id: string
  title: string
  status: string
  date: string
  amount: string
  meta: string
}

const PURCHASE_RECORDS: TransactionRecord[] = [
  {
    id: 'purchase-8411',
    title: 'Gold Coins package',
    status: 'Completed',
    date: 'Today, 10:42 AM',
    amount: '$49.99',
    meta: '130,000 GC + 65 SC bonus',
  },
  {
    id: 'purchase-8384',
    title: 'Gold Coins package',
    status: 'Completed',
    date: 'May 30, 2026',
    amount: '$19.99',
    meta: '45,000 GC + 20 SC bonus',
  },
  {
    id: 'purchase-8310',
    title: 'Gold Coins package',
    status: 'Processing',
    date: 'May 24, 2026',
    amount: '$9.99',
    meta: '20,000 GC + 10 SC bonus',
  },
]

const REDEMPTION_RECORDS: TransactionRecord[] = [
  {
    id: 'redemption-3251',
    title: 'Prize redemption',
    status: 'Pending review',
    date: 'Today, 8:15 AM',
    amount: 'SC 100.00',
    meta: 'ACH bank transfer',
  },
  {
    id: 'redemption-3199',
    title: 'Prize redemption',
    status: 'Completed',
    date: 'May 28, 2026',
    amount: 'SC 50.00',
    meta: 'ACH bank transfer',
  },
]

const TABS: Array<{ id: TransactionTab; label: string }> = [
  { id: 'purchases', label: 'My purchases' },
  { id: 'redemptions', label: 'My redemptions' },
]

function TransactionList({ records }: { records: TransactionRecord[] }) {
  return (
    <ul className='account-page__list' aria-label='Transaction records'>
      {records.map((record) => (
        <li key={record.id} className='account-page__record'>
          <div className='account-page__record-main'>
            <span className='account-page__record-title'>{record.title}</span>
            <span className='account-page__record-meta'>{record.meta}</span>
            <span className='account-page__record-date'>{record.date}</span>
          </div>
          <div className='account-page__record-side'>
            <span className='account-page__record-amount'>{record.amount}</span>
            <span className='account-page__status'>{record.status}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/**
 * Renders the Transactions Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TransactionsPage() {
  const PageShellSlot = useBrandSlot('page-shell')
  const [activeTab, setActiveTab] = useState<TransactionTab>('purchases')

  const records = useMemo(() => (activeTab === 'purchases' ? PURCHASE_RECORDS : REDEMPTION_RECORDS), [activeTab])

  if (!PageShellSlot) return null

  return (
    <PageShellSlot title='Transaction History' showBack playfameHeader='title'>
      <div className='account-page transactions-page' data-testid='transactions-page'>
        <h1 className='sr-only'>Transaction History</h1>

        <section className='account-page__panel'>
          <p className='account-page__eyebrow'>Account Activity</p>
          <h2 className='account-page__title'>Transaction History</h2>
          <p className='account-page__copy'>
            Last 3 months of history is available to view below. For more information, contact support.
          </p>
        </section>

        <div className='account-page__tabs' role='tablist' aria-label='Transaction history type'>
          {TABS.map((tab) => (
            <Button
              key={tab.id}
              data-testid={`transactions-tab-${tab.id}`}
              type='button'
              variant='ghost'
              size='sm'
              role='tab'
              aria-selected={activeTab === tab.id}
              className='account-page__tab'
              onClick={() => {
                setActiveTab(tab.id)
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <section className='account-page__panel'>
          <div className='account-page__filter-row'>
            <span>Filter by</span>
            <strong>Last 30 days</strong>
          </div>
          <TransactionList records={records} />
        </section>
      </div>
    </PageShellSlot>
  )
}

export default TransactionsPage
