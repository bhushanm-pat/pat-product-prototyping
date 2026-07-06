import React, { useMemo, useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  ModelBadge,
  Select,
  Table,
} from '@/backoffice/components/ui'
import type { ColumnConfig } from '@/backoffice/components/ui'
import { lotteries } from '@/backoffice/data'
import type { ParticipantDrawData } from '@/backoffice/data/games/lotteryTypes'
import {
  filterLotteryAssignments,
  filterUserLotteryDraws,
  getLotteryAssignmentRows,
  getLotteryDrawRows,
} from '@/backoffice/components/pages/account/accountLotteryViewModel'
import type {
  DrawStatusFilter,
  EnrichedLotteryAssignment,
  LotteryStatusFilter,
  YesNoAllFilter,
} from '@/backoffice/components/pages/account/accountLotteryViewModel'

export interface AccountLotteryListViewProps {
  assignments: EnrichedLotteryAssignment[]
  onViewDraws: (lotteryId: number, lotteryName: string) => void
}

export interface AccountLotteryDrawsViewProps {
  lotteryName: string
  lotteryId: number
  draws: ParticipantDrawData[]
  onBack: () => void
}

const LOTTERY_STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'ended', label: 'Ended' },
  { value: 'upcoming', label: 'Upcoming' },
]

const DRAW_STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'upcoming', label: 'Upcoming' },
]

const YES_NO_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

const LOTTERY_LIST_COLUMNS: ColumnConfig[] = [
  { key: 'lotteryId', label: 'Lottery ID', sortable: true },
  { key: 'lotteryName', label: 'Lottery Name', sortable: true },
  { key: 'status', label: 'Status', sortable: true, alignment: 'center' },
  { key: 'startAt', label: 'Start Datetime', sortable: true },
  { key: 'endAt', label: 'End Datetime', sortable: true },
  { key: 'drawsParticipated', label: 'Draws Participated', sortable: true, alignment: 'right' },
  { key: 'drawsWon', label: 'Draws Won', sortable: true, alignment: 'right' },
  { key: 'totalTickets', label: 'Total Tickets', sortable: true, alignment: 'right' },
  { key: 'totalGoldenTickets', label: 'Total Golden Tickets', sortable: true, alignment: 'right' },
  { key: 'totalWins', label: 'Total Wins', sortable: true },
  { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' },
]

const DRAW_LIST_COLUMNS: ColumnConfig[] = [
  { key: 'drawNumber', label: 'Draw #', sortable: true },
  { key: 'drawDateTime', label: 'Draw Date/Time', sortable: true },
  { key: 'status', label: 'Status', sortable: true, alignment: 'center' },
  { key: 'normalTickets', label: 'Normal Tickets', sortable: true, alignment: 'right' },
  { key: 'goldenTickets', label: 'Golden Tickets', sortable: true, alignment: 'right' },
  { key: 'participated', label: 'Participated', sortable: true, alignment: 'center' },
  { key: 'won', label: 'Won', sortable: true, alignment: 'center' },
  { key: 'prizeWon', label: 'Prize Won', sortable: true },
  { key: 'claimStatus', label: 'Claim Status', sortable: true, alignment: 'center' },
]

/**
 * Renders the account lottery assignment list, filters, and table actions.
 *
 * @param props - Account lottery list props.
 * @param props.assignments - Enriched lottery assignments for the selected account.
 * @param props.onViewDraws - Opens the draw list for a lottery assignment.
 * @returns JSX for the account lottery list view.
 */
export const AccountLotteryListView: React.FC<AccountLotteryListViewProps> = ({ assignments, onViewDraws }) => {
  const [searchName, setSearchName] = useState('')
  const [statusFilter, setStatusFilter] = useState<LotteryStatusFilter>('all')
  const [appliedSearchName, setAppliedSearchName] = useState('')
  const [appliedStatusFilter, setAppliedStatusFilter] = useState<LotteryStatusFilter>('all')

  const filteredAssignments = useMemo(() => {
    return filterLotteryAssignments(assignments, lotteries, {
      searchName: appliedSearchName,
      status: appliedStatusFilter,
    })
  }, [assignments, appliedSearchName, appliedStatusFilter])

  const data = getLotteryAssignmentRows(filteredAssignments, lotteries).map((assignment) => ({
    lotteryId: (
      <a
        href={`/backoffice/lotteries/${String(assignment.lotteryId)}`}
        target='_blank'
        rel='noopener noreferrer'
        className='text-bo-primary hover:underline'
      >
        {assignment.lotteryCode}
      </a>
    ),
    lotteryName: assignment.lotteryName,
    status: <ModelBadge badge={assignment.status} />,
    startAt: assignment.startAt,
    endAt: assignment.endAt,
    drawsParticipated: assignment.drawsParticipated,
    drawsWon: assignment.drawsWon,
    totalTickets: assignment.totalTickets,
    totalGoldenTickets: assignment.totalGoldenTickets,
    totalWins: assignment.totalWins,
    actions: (
      <Button
        data-testid='account-lottery-page-view-draws'
        variant='secondary'
        size='sm'
        onClick={() => {
          onViewDraws(assignment.lotteryId, assignment.lotteryName)
        }}
      >
        View Draws
      </Button>
    ),
  }))

  const handleSearch = () => {
    setAppliedSearchName(searchName)
    setAppliedStatusFilter(statusFilter)
  }

  const handleClear = () => {
    setSearchName('')
    setStatusFilter('all')
    setAppliedSearchName('')
    setAppliedStatusFilter('all')
  }

  return (
    <div className='flex flex-col gap-6'>
      <Card>
        <CardHeader variant='gradient-blue'>
          <CardTitle>Lotteries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-wrap items-end gap-4 mb-6'>
            <div className='flex-1 min-w-[200px] max-w-[300px]'>
              <Input
                label='Search by Lottery Name'
                value={searchName}
                onChange={(event) => {
                  setSearchName(event.target.value)
                }}
                placeholder='Enter lottery name...'
              />
            </div>
            <div className='w-[160px]'>
              <Select
                label='Status'
                value={statusFilter}
                onChange={(value) => {
                  setStatusFilter(value as LotteryStatusFilter)
                }}
                options={LOTTERY_STATUS_OPTIONS}
              />
            </div>
            <div className='flex gap-2'>
              <Button data-testid='account-lottery-page-search' variant='primary' size='sm' onClick={handleSearch}>
                Search
              </Button>
              <Button data-testid='account-lottery-page-clear' variant='secondary' size='sm' onClick={handleClear}>
                Clear
              </Button>
            </div>
          </div>

          {filteredAssignments.length > 0 ? (
            <Table columns={LOTTERY_LIST_COLUMNS} data={data} pageSize={10} onRefresh={() => {}} />
          ) : (
            <div className='flex flex-col items-center justify-center py-12 text-bo-text-muted'>
              <p>This user has not been assigned to any lotteries</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * Renders account lottery draws, breadcrumb navigation, and draw-level filters.
 *
 * @param props - Account lottery draw view props.
 * @param props.lotteryName - Display name for the selected lottery.
 * @param props.lotteryId - Selected lottery ID used for draw links.
 * @param props.draws - Draw participation rows for the selected account and lottery.
 * @param props.onBack - Returns to the account lottery list.
 * @returns JSX for the account lottery draw view.
 */
export const AccountLotteryDrawsView: React.FC<AccountLotteryDrawsViewProps> = ({
  lotteryName,
  lotteryId,
  draws,
  onBack,
}) => {
  const [drawStatusFilter, setDrawStatusFilter] = useState<DrawStatusFilter>('all')
  const [drawWonFilter, setDrawWonFilter] = useState<YesNoAllFilter>('all')
  const [drawParticipatedFilter, setDrawParticipatedFilter] = useState<YesNoAllFilter>('all')

  const filteredDraws = useMemo(() => {
    return filterUserLotteryDraws(draws, {
      status: drawStatusFilter,
      won: drawWonFilter,
      participated: drawParticipatedFilter,
    })
  }, [draws, drawParticipatedFilter, drawStatusFilter, drawWonFilter])

  const data = getLotteryDrawRows(filteredDraws).map((draw) => ({
    drawNumber: (
      <a
        href={`/backoffice/lotteries/${String(lotteryId)}/draws/${String(draw.drawId)}`}
        target='_blank'
        rel='noopener noreferrer'
        className='text-bo-primary hover:underline'
      >
        {draw.drawNumberLabel}
      </a>
    ),
    drawDateTime: draw.drawDateTime,
    status: <ModelBadge badge={draw.status} />,
    normalTickets: draw.normalTickets,
    goldenTickets: draw.goldenTickets,
    participated: draw.participated,
    won: draw.won,
    prizeWon: draw.prizeWon,
    claimStatus: <ModelBadge badge={draw.claimStatus} />,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <Card>
        <CardHeader variant='gradient-blue'>
          <div className='flex items-center gap-2'>
            <Button
              data-testid='account-lottery-page-back'
              variant='link'
              onClick={onBack}
              className='text-bo-text-secondary hover:text-bo-primary transition-colors no-underline h-auto p-0'
            >
              Lotteries
            </Button>
            <span className='text-bo-text-secondary'>&gt;</span>
            <CardTitle>{lotteryName}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className='flex flex-wrap items-end gap-4 mb-6'>
            <div className='w-[140px]'>
              <Select
                label='Status'
                value={drawStatusFilter}
                onChange={(value) => {
                  setDrawStatusFilter(value as DrawStatusFilter)
                }}
                options={DRAW_STATUS_OPTIONS}
              />
            </div>
            <div className='w-[120px]'>
              <Select
                label='Won'
                value={drawWonFilter}
                onChange={(value) => {
                  setDrawWonFilter(value as YesNoAllFilter)
                }}
                options={YES_NO_OPTIONS}
              />
            </div>
            <div className='w-[140px]'>
              <Select
                label='Participated'
                value={drawParticipatedFilter}
                onChange={(value) => {
                  setDrawParticipatedFilter(value as YesNoAllFilter)
                }}
                options={YES_NO_OPTIONS}
              />
            </div>
          </div>

          {filteredDraws.length > 0 ? (
            <Table columns={DRAW_LIST_COLUMNS} data={data} pageSize={10} onRefresh={() => {}} />
          ) : (
            <div className='flex flex-col items-center justify-center py-12 text-bo-text-muted'>
              <p>No draws found for this lottery</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
