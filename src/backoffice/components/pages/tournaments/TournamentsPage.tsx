import React, { useMemo, useState } from 'react'
import { ModelBadge, Button, FilterSelect, SearchForm, Table, type ColumnConfig } from '@/backoffice/components/ui'
import { tournamentBoTemplates, type TournamentBoTemplate } from '@/backoffice/data/games/tournamentMockData'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  DEFAULT_TOURNAMENT_FILTERS,
  filterTournamentTemplates,
  getTournamentStatusBadge,
  getTournamentSummary,
} from './tournamentsViewModel'

interface TournamentsPageProps {
  view: FeatureView
}

const INTEGER_FORMAT = new Intl.NumberFormat('en-US')
const SC_FORMAT = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
})

const STATUS_OPTIONS = [
  { value: 'RUNNING', label: 'Running' },
  { value: 'UPCOMING', label: 'Upcoming' },
  { value: 'ENDED', label: 'Ended' },
]

const CURRENCY_OPTIONS = [
  { value: 'SC', label: 'SC' },
  { value: 'GC', label: 'GC' },
]

const TEMPLATE_COLUMNS: ColumnConfig[] = [
  { key: 'title', label: 'Template', sortable: true },
  { key: 'code', label: 'Code', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'currency', label: 'Currency', sortable: true },
  { key: 'minBet', label: 'Min bet', sortable: true, alignment: 'right' },
  { key: 'rounds', label: 'Rounds', sortable: true, alignment: 'right' },
  { key: 'eligibleGames', label: 'Games', sortable: true },
  { key: 'prizePool', label: 'SC pool', sortable: true, alignment: 'right' },
  { key: 'tiers', label: 'Tiers', sortable: true, alignment: 'right' },
]

const INSTANCE_COLUMNS: ColumnConfig[] = [
  { key: 'title', label: 'Tournament', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'schedule', label: 'Schedule', sortable: true },
  { key: 'entrants', label: 'Entrants', sortable: true, alignment: 'right' },
  { key: 'joined', label: 'Joined', sortable: true },
  { key: 'scoreState', label: 'Score state', sortable: true },
  { key: 'eligibleGames', label: 'Games', sortable: true },
]

/** Backoffice tournament setup and live-instance review surface. */
export const TournamentsPage: React.FC<TournamentsPageProps> = ({ view }) => {
  const [filters, setFilters] = useState(DEFAULT_TOURNAMENT_FILTERS)
  const visibleRows = useMemo(() => filterTournamentTemplates(tournamentBoTemplates, filters), [filters])
  const summary = useMemo(() => getTournamentSummary(visibleRows), [visibleRows])
  const isInstancesView = view === 'TournamentInstancesView'

  return (
    <div className='flex flex-col gap-6'>
      <Header view={view} />
      <SummaryStrip
        entrants={summary.entrants}
        runningCount={summary.runningCount}
        templateCount={summary.templateCount}
        totalScPrizePool={summary.totalScPrizePool}
      />
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => {
          setFilters(DEFAULT_TOURNAMENT_FILTERS)
        }}
      />
      <Table
        columns={isInstancesView ? INSTANCE_COLUMNS : TEMPLATE_COLUMNS}
        data={visibleRows.map((row) => (isInstancesView ? createInstanceRow(row) : createTemplateRow(row)))}
        pageSize={10}
      />
    </div>
  )
}

function Header({ view }: { view: FeatureView }) {
  const title = view === 'TournamentInstancesView' ? 'Tournament Instances' : 'Tournament Templates'
  const description =
    view === 'TournamentInstancesView'
      ? 'Review live tournament status, entrants, and scoring readiness behind the app simulator.'
      : 'Review schedule, eligibility, scoring rules, and prize setup behind tournament prototypes.'

  return (
    <div className='flex flex-col gap-1'>
      <h2 className='text-xl font-semibold text-bo-text-primary'>{title}</h2>
      <p className='text-sm text-bo-text-secondary'>{description}</p>
    </div>
  )
}

function SummaryStrip(props: {
  entrants: number
  runningCount: number
  templateCount: number
  totalScPrizePool: number
}) {
  return (
    <div className='grid grid-cols-2 gap-3 md:grid-cols-4'>
      <SummaryMetric label='Templates' value={INTEGER_FORMAT.format(props.templateCount)} />
      <SummaryMetric label='Running' value={INTEGER_FORMAT.format(props.runningCount)} />
      <SummaryMetric label='Entrants' value={INTEGER_FORMAT.format(props.entrants)} />
      <SummaryMetric label='SC pool' value={SC_FORMAT.format(props.totalScPrizePool)} />
    </div>
  )
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-lg border border-bo-border-default bg-bo-bg-panel p-4 shadow-bo-sm'>
      <div className='text-xs font-medium uppercase tracking-wide text-bo-text-secondary'>{label}</div>
      <div className='mt-1 text-2xl font-semibold text-bo-text-primary'>{value}</div>
    </div>
  )
}

function FilterBar({ filters, onChange, onReset }: FilterBarProps) {
  return (
    <div className='flex flex-wrap items-end gap-3 rounded-lg border border-bo-border-default bg-bo-bg-panel p-4 shadow-bo-sm'>
      <SearchForm
        className='min-w-[220px] flex-1'
        label='Search'
        onChange={(search) => {
          onChange({ ...filters, search })
        }}
        placeholder='Search title, code, or game'
        value={filters.search}
      />
      <FilterSelect
        className='w-40'
        label='Status'
        onChange={(status) => {
          onChange({ ...filters, status })
        }}
        options={STATUS_OPTIONS}
        placeholder='All statuses'
        value={filters.status}
      />
      <FilterSelect
        className='w-32'
        label='Currency'
        onChange={(currency) => {
          onChange({ ...filters, currency })
        }}
        options={CURRENCY_OPTIONS}
        placeholder='All'
        value={filters.currency}
      />
      <Button
        data-testid='tournaments-page-reset-filters'
        onClick={onReset}
        size='sm'
        type='button'
        variant='secondary'
      >
        Reset
      </Button>
    </div>
  )
}

interface FilterBarProps {
  filters: typeof DEFAULT_TOURNAMENT_FILTERS
  onChange: (filters: typeof DEFAULT_TOURNAMENT_FILTERS) => void
  onReset: () => void
}

function createTemplateRow(row: TournamentBoTemplate) {
  return {
    title: <span className='font-medium text-bo-primary'>{row.title}</span>,
    code: <CodeCell code={row.code} />,
    status: <ModelBadge badge={getTournamentStatusBadge(row.status)} />,
    currency: row.currency,
    minBet: row.minBetAmount.toFixed(2),
    rounds: row.maxAmountOfRounds === null ? 'Unlimited' : INTEGER_FORMAT.format(row.maxAmountOfRounds),
    eligibleGames: formatEligibleGames(row),
    prizePool: SC_FORMAT.format(row.prizePool.sc),
    tiers: INTEGER_FORMAT.format(row.prizes.length),
  }
}

function createInstanceRow(row: TournamentBoTemplate) {
  return {
    title: <span className='font-medium text-bo-primary'>{row.title}</span>,
    status: <ModelBadge badge={getTournamentStatusBadge(row.status)} />,
    schedule: row.scheduleLabel,
    entrants: INTEGER_FORMAT.format(row.totalJoins),
    joined: row.joined ? 'Yes' : 'No',
    scoreState: row.joined ? 'Joined player active' : 'Not joined',
    eligibleGames: formatEligibleGames(row),
  }
}

function CodeCell({ code }: { code: string }) {
  return <span className='font-mono text-xs text-bo-text-secondary'>{code}</span>
}

function formatEligibleGames(row: TournamentBoTemplate): string {
  return row.eligibleGameCodes.join(', ')
}
