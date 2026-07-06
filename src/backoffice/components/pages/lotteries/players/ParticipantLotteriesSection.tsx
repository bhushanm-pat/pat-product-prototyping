import { useMemo } from 'react'

import { Button, ModelBadge, Table } from '@/backoffice/components/ui'
import { participantLotteryAssignments, type ParticipantLotteryAssignment } from '@/backoffice/data'
import {
  getParticipantLotteryAssignments,
  getParticipantLotteryAssignmentRows,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'

interface ParticipantLotteriesSectionProps {
  accountId: string
  onBack: () => void
  onViewDraws: (assignment: ParticipantLotteryAssignment) => void
  onViewLottery: (lotteryId: number) => void
}

/**
 * Renders the lotteries assigned to a selected participant.
 *
 * @returns JSX for the backoffice participant lotteries section.
 */
export function ParticipantLotteriesSection({
  accountId,
  onBack,
  onViewDraws,
  onViewLottery,
}: ParticipantLotteriesSectionProps) {
  const assignments = useMemo(() => {
    return getParticipantLotteryAssignments(accountId, participantLotteryAssignments)
  }, [accountId])

  const columns = [
    { key: 'lotteryId', label: 'Lottery ID', sortable: true },
    { key: 'lotteryCode', label: 'Lottery Code', sortable: true },
    { key: 'lotteryName', label: 'Lottery Name', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'assignedAt', label: 'Assigned Date', sortable: true },
    { key: 'drawsParticipated', label: 'Draws Participated', sortable: true, alignment: 'right' as const },
    { key: 'ticketsEarned', label: 'Tickets Earned', sortable: true, alignment: 'right' as const },
    { key: 'goldenTicketsEarned', label: 'Golden Tickets', sortable: true, alignment: 'right' as const },
    { key: 'drawsWon', label: 'Draws Won', sortable: true, alignment: 'right' as const },
    { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' as const },
  ]

  const tableData = getParticipantLotteryAssignmentRows(assignments).map((assignment) => ({
    lotteryId: (
      <Button
        data-testid='players-view-view-lottery'
        variant='link'
        className='text-bo-primary hover:underline font-medium'
        onClick={() => {
          onViewLottery(assignment.lotteryIdValue)
        }}
        title='Open lottery details in new tab'
      >
        {assignment.lotteryId}
      </Button>
    ),
    lotteryCode: assignment.lotteryCode,
    lotteryName: assignment.lotteryName,
    status: <ModelBadge badge={assignment.status} />,
    assignedAt: assignment.assignedAt,
    drawsParticipated: assignment.drawsParticipated,
    ticketsEarned: assignment.ticketsEarned,
    goldenTicketsEarned: assignment.goldenTicketsEarned,
    drawsWon: assignment.drawsWon,
    actions: (
      <Button
        data-testid='players-view-view-draws'
        key={`action-${assignment.lotteryId}`}
        variant='secondary'
        size='sm'
        onClick={() => {
          const selectedAssignment = assignments.find((candidate) => candidate.lotteryId === assignment.lotteryIdValue)
          if (selectedAssignment) onViewDraws(selectedAssignment)
        }}
      >
        View Draws
      </Button>
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <Button
          data-testid='players-view-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary transition-colors text-sm font-medium'
        >
          &larr; Back to Search Results
        </Button>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Participant: {accountId}</h2>
      </div>

      {/* Lotteries List */}
      {assignments.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-16 text-bo-text-muted bg-bo-gray-50/50 rounded-lg border border-dashed border-bo-border-default'>
          <p className='text-lg font-medium'>This user has not been assigned to any lotteries</p>
        </div>
      ) : (
        <Table columns={columns} data={tableData} pageSize={10} onRefresh={() => {}} />
      )}
    </div>
  )
}
