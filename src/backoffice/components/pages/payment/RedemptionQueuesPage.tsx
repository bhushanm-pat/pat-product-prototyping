/**
 * Redemption Queues Page
 * Handles all redemption queue views from the Payment sidebar.
 */

import React, { useMemo, useState } from 'react'
import {
  RedemptionQueueFilters,
  RedemptionQueueShell,
  type RedemptionQueueFilterKey,
  type RedemptionQueueNotice,
} from '@/backoffice/components/pages/payment/RedemptionQueuesPage.parts'
import {
  DEFAULT_REDEMPTION_FILTERS,
  countManualInterventionRequests,
  countReadyForPaymentRequests,
  countRiskReviewRequests,
  filterRedemptionRequests,
  getRedemptionRows,
  type RedemptionFilters,
  type RedemptionRequestRow,
} from '@/backoffice/components/pages/payment/view-models/redemptionQueuesViewModel'
import { ModelBadge, OptionalModelBadge, Table } from '@/backoffice/components/ui'
import type { ColumnConfig } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_REDEMPTION_REQUESTS } from '@/backoffice/data'

interface RedemptionQueuesPageProps {
  view: PaymentFeatureView
}

interface RedemptionQueueViewProps {
  title: string
  description: string
  filterFields: RedemptionQueueFilterKey[]
  notice: RedemptionQueueNotice | null
  includeManualColumns?: boolean
}

/**
 * Routes to the selected redemption queue subview.
 *
 * @param props - Redemption queue page props.
 * @param props.view - Active payment feature view.
 * @returns JSX for the selected redemption queue.
 */
export const RedemptionQueuesPage: React.FC<RedemptionQueuesPageProps> = ({ view }) => {
  switch (view) {
    case 'RiskRedemptionView':
      return <RiskRedemptionQueueView />
    case 'PaymentRedemptionView':
      return <PaymentRedemptionQueueView />
    case 'ManualConfirmRedemptionView':
      return <ManualConfirmQueueView />
    default:
      return <RiskRedemptionQueueView />
  }
}

const RISK_FILTER_FIELDS: RedemptionQueueFilterKey[] = ['status', 'riskStatus', 'provider', 'country', 'accountId']
const PAYMENT_FILTER_FIELDS: RedemptionQueueFilterKey[] = ['status', 'riskStatus', 'provider', 'accountId']
const MANUAL_FILTER_FIELDS: RedemptionQueueFilterKey[] = ['status', 'riskStatus', 'accountId']

const REDEMPTION_QUEUE_COLUMNS: ColumnConfig[] = [
  { key: 'id', label: 'ID', sortable: true, alignment: 'right' },
  { key: 'accountId', label: 'Account', sortable: true },
  { key: 'fullName', label: 'Name', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true, alignment: 'right' },
  { key: 'currency', label: 'Currency', sortable: true },
  { key: 'provider', label: 'Provider', sortable: true },
  { key: 'status', label: 'Status', sortable: true, alignment: 'center' },
  { key: 'riskStatus', label: 'Risk Status', sortable: true, alignment: 'center' },
  { key: 'fraudScore', label: 'Fraud Score', sortable: true, alignment: 'center' },
  { key: 'agentName', label: 'Agent', sortable: true },
  { key: 'createdAt', label: 'Created', sortable: true },
]

const MANUAL_REDEMPTION_COLUMNS: ColumnConfig[] = [
  ...REDEMPTION_QUEUE_COLUMNS,
  { key: 'manualIntervention', label: 'Manual', sortable: true, alignment: 'center' },
  { key: 'comments', label: 'Comments', sortable: false },
]

const createRiskNotice = (): RedemptionQueueNotice | null => {
  const pendingCount = countRiskReviewRequests(MOCK_REDEMPTION_REQUESTS)
  if (pendingCount === 0) return null

  return {
    icon: '⚠️',
    text: `${String(pendingCount)} redemption(s) require risk review`,
    className: 'bg-bo-amber-500/10 border-bo-amber-500/20',
    textClassName: 'text-bo-amber-500',
  }
}

const createPaymentNotice = (): RedemptionQueueNotice | null => {
  const readyForPayment = countReadyForPaymentRequests(MOCK_REDEMPTION_REQUESTS)
  if (readyForPayment === 0) return null

  return {
    icon: '💳',
    text: `${String(readyForPayment)} redemption(s) ready for payment processing`,
    className: 'bg-bo-blue-50 border-bo-blue-100',
    textClassName: 'text-bo-blue-700',
  }
}

const createManualNotice = (): RedemptionQueueNotice | null => {
  const manualCount = countManualInterventionRequests(MOCK_REDEMPTION_REQUESTS)
  if (manualCount === 0) return null

  return {
    icon: '✋',
    text: `${String(manualCount)} redemption(s) require manual confirmation`,
    className: 'bg-bo-amber-500/10 border-bo-amber-500/20',
    textClassName: 'text-bo-amber-500',
  }
}

const getQueueRows = (filters: RedemptionFilters) => {
  return getRedemptionRows(filterRedemptionRequests(MOCK_REDEMPTION_REQUESTS, filters))
}

const mapRedemptionRow = (request: RedemptionRequestRow) => ({
  id: request.id,
  accountId: request.accountId,
  fullName: request.fullName,
  amount: request.amount,
  currency: request.currency,
  provider: request.provider,
  status: <ModelBadge key={`status-${request.id}`} badge={request.status} />,
  riskStatus: <ModelBadge key={`risk-${request.id}`} badge={request.riskStatus} />,
  fraudScore: <OptionalModelBadge key={`fraud-${request.id}`} badge={request.fraudScore} />,
  agentName: request.agentName,
  createdAt: request.createdAt,
})

const mapRedemptionData = (requests: readonly RedemptionRequestRow[]) => requests.map(mapRedemptionRow)

const mapManualRedemptionData = (requests: readonly RedemptionRequestRow[]) =>
  requests.map((request) => ({
    ...mapRedemptionRow(request),
    manualIntervention: <ModelBadge key={`manual-${request.id}`} badge={request.manualIntervention} />,
    comments: request.comments,
  }))

const RedemptionQueueView: React.FC<RedemptionQueueViewProps> = ({
  title,
  description,
  filterFields,
  notice,
  includeManualColumns = false,
}) => {
  const [filters, setFilters] = useState(DEFAULT_REDEMPTION_FILTERS)

  const rows = useMemo(() => getQueueRows(filters), [filters])
  const columns = includeManualColumns ? MANUAL_REDEMPTION_COLUMNS : REDEMPTION_QUEUE_COLUMNS
  const data = includeManualColumns ? mapManualRedemptionData(rows) : mapRedemptionData(rows)

  const handleClear = () => {
    setFilters(DEFAULT_REDEMPTION_FILTERS)
  }

  return (
    <RedemptionQueueShell title={title} description={description} notice={notice}>
      <RedemptionQueueFilters
        filters={filters}
        setFilters={setFilters}
        fields={filterFields}
        onClear={handleClear}
        extraButtons={
          includeManualColumns ? [{ text: 'Bulk Approve', icon: 'check', variant: 'success' as const }] : []
        }
      />
      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </RedemptionQueueShell>
  )
}

const RiskRedemptionQueueView: React.FC = () => {
  return (
    <RedemptionQueueView
      title='Risk Redemption Queue'
      description='Review and approve redemption requests requiring risk assessment'
      filterFields={RISK_FILTER_FIELDS}
      notice={createRiskNotice()}
    />
  )
}

const PaymentRedemptionQueueView: React.FC = () => {
  return (
    <RedemptionQueueView
      title='Payment Redemption Queue'
      description='Process approved redemption requests for payment'
      filterFields={PAYMENT_FILTER_FIELDS}
      notice={createPaymentNotice()}
    />
  )
}

const ManualConfirmQueueView: React.FC = () => {
  return (
    <RedemptionQueueView
      title='Manual Confirm Queue'
      description='Redemptions requiring manual confirmation before processing'
      filterFields={MANUAL_FILTER_FIELDS}
      notice={createManualNotice()}
      includeManualColumns
    />
  )
}
