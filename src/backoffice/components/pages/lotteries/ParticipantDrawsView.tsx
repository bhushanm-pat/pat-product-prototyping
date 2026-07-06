import React, { useState, useMemo } from 'react'
import { ModelBadge, Table, Button, Select } from '@/backoffice/components/ui'
import { participantDrawData, lotteryDraws } from '@/backoffice/data'
import type { ParticipantLotteryAssignment } from '@/backoffice/data'
import {
  filterParticipantDrawRows,
  getParticipantDrawDisplayRows,
  getParticipantDrawRows,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'
import type {
  ParticipantDrawBooleanModel,
  ParticipantDrawBooleanFilter,
  ParticipantDrawStatusFilter,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'

interface ParticipantDrawsViewProps {
  accountId: string
  lottery: ParticipantLotteryAssignment
  onBack: () => void
  onViewDraw: (drawId: number) => void
}

/**
 * Renders the Participant Draws View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ParticipantDrawsView: React.FC<ParticipantDrawsViewProps> = ({
  accountId,
  lottery,
  onBack,
  onViewDraw,
}) => {
  const [statusFilter, setStatusFilter] = useState<ParticipantDrawStatusFilter>('All')
  const [wonFilter, setWonFilter] = useState<ParticipantDrawBooleanFilter>('All')
  const [participatedFilter, setParticipatedFilter] = useState<ParticipantDrawBooleanFilter>('All')

  const drawsWithParticipation = useMemo(
    () => getParticipantDrawRows(accountId, lottery.lotteryId, lotteryDraws, participantDrawData),
    [accountId, lottery.lotteryId],
  )

  const filteredDraws = useMemo(() => {
    return filterParticipantDrawRows(drawsWithParticipation, {
      status: statusFilter,
      won: wonFilter,
      participated: participatedFilter,
    })
  }, [drawsWithParticipation, statusFilter, wonFilter, participatedFilter])

  const columns = [
    { key: 'drawNumber', label: 'Draw #', sortable: true },
    { key: 'drawAt', label: 'Draw Date/Time', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'normalTicketsEarned', label: 'Normal Tickets', sortable: true, alignment: 'right' as const },
    { key: 'goldenTicketsEarned', label: 'Golden Tickets', sortable: true, alignment: 'right' as const },
    { key: 'participated', label: 'Participated', sortable: true, alignment: 'center' as const },
    { key: 'won', label: 'Won', sortable: true, alignment: 'center' as const },
    { key: 'prizeWon', label: 'Prize Won', sortable: false },
    { key: 'claimStatus', label: 'Claim Status', sortable: true },
  ]

  const getBooleanText = (value: ParticipantDrawBooleanModel) => <span className={value.className}>{value.label}</span>

  const tableData = getParticipantDrawDisplayRows(filteredDraws).map((draw) => ({
    drawNumber: (
      <Button
        data-testid='participant-draws-view-view-draw'
        variant='link'
        className='text-bo-primary hover:underline font-medium'
        onClick={() => {
          onViewDraw(draw.drawIdValue)
        }}
      >
        {draw.drawNumber}
      </Button>
    ),
    drawAt: draw.drawAt,
    status: <ModelBadge badge={draw.status} />,
    normalTicketsEarned: draw.normalTicketsEarned,
    goldenTicketsEarned: draw.goldenTicketsEarned,
    participated: getBooleanText(draw.participated),
    won: getBooleanText(draw.won),
    prizeWon: draw.prizeWon,
    claimStatus: <ModelBadge badge={draw.claimStatus} />,
  }))

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <Button
          data-testid='participant-draws-view-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary transition-colors text-sm font-medium'
        >
          &larr; Back to Lotteries
        </Button>
        <h2 className='text-xl font-semibold text-bo-text-primary'>
          Participant: {accountId} - {lottery.lotteryName}
        </h2>
      </div>

      {/* Filters */}
      <div className='flex flex-wrap items-center gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <Select
          label='Status'
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v as ParticipantDrawStatusFilter)
          }}
          options={[
            { value: 'All', label: 'All' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Upcoming', label: 'Upcoming' },
          ]}
        />
        <Select
          label='Won'
          value={wonFilter}
          onChange={(v) => {
            setWonFilter(v as ParticipantDrawBooleanFilter)
          }}
          options={[
            { value: 'All', label: 'All' },
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
        />
        <Select
          label='Participated'
          value={participatedFilter}
          onChange={(v) => {
            setParticipatedFilter(v as ParticipantDrawBooleanFilter)
          }}
          options={[
            { value: 'All', label: 'All' },
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
        />
      </div>

      {/* Draws List */}
      <Table columns={columns} data={tableData} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
