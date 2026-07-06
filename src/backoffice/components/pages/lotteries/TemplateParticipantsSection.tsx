import React, { useMemo } from 'react'
import { lotteryDraws, lotteryParticipations } from '@/backoffice/data'
import {
  getTemplateParticipantDisplayModel,
  getTemplateParticipantSummary,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'
import { Table, type ColumnConfig } from '@/backoffice/components/ui'
import { SectionHeader } from './components/LotteryDetailHelpers'

interface TemplateParticipantsSectionProps {
  templateId: number
}

const TOP_PARTICIPANT_COLUMNS: ColumnConfig[] = [
  { key: 'rank', label: '#', sortable: false },
  { key: 'accountId', label: 'Account', sortable: false },
  { key: 'email', label: 'Email', sortable: false },
  { key: 'entries', label: 'Entries', sortable: false, alignment: 'right' },
  { key: 'tickets', label: 'Tickets', sortable: false, alignment: 'right' },
  { key: 'wins', label: 'Wins', sortable: false, alignment: 'right' },
]

/**
 * Renders the Template Participants Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TemplateParticipantsSection: React.FC<TemplateParticipantsSectionProps> = ({ templateId }) => {
  const { hasDraws, stats, topParticipants } = useMemo(
    () => getTemplateParticipantSummary(templateId, lotteryDraws, lotteryParticipations),
    [templateId],
  )
  const displayModel = useMemo(
    () => getTemplateParticipantDisplayModel({ hasDraws, stats, topParticipants }),
    [hasDraws, stats, topParticipants],
  )

  if (!hasDraws) {
    return null
  }

  return (
    <>
      <SectionHeader title='Participation Statistics' />
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        {displayModel.statCards.map((card) => (
          <div key={card.key} className={card.className}>
            <div className={card.valueClassName}>{card.value}</div>
            <div className='text-xs text-bo-text-secondary mt-1'>{card.label}</div>
          </div>
        ))}
      </div>

      {displayModel.bonusStatCards.length > 0 && (
        <div className='grid grid-cols-2 gap-4'>
          {displayModel.bonusStatCards.map((card) => (
            <div key={card.key} className={card.className}>
              <div className={card.valueClassName}>{card.value}</div>
              <div className='text-xs text-bo-text-secondary mt-1'>{card.label}</div>
            </div>
          ))}
        </div>
      )}

      {displayModel.topParticipantRows.length > 0 && (
        <>
          <div className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider mt-4'>
            Top Participants (by tickets)
          </div>
          <Table
            columns={TOP_PARTICIPANT_COLUMNS}
            data={displayModel.topParticipantRows.map((participant) => ({
              id: participant.accountId,
              rank: <span className='text-bo-text-muted'>{participant.rank}</span>,
              accountId: <span className='font-mono text-xs'>{participant.accountId}</span>,
              email: participant.email,
              entries: participant.entries,
              tickets: <span className='font-medium'>{participant.tickets}</span>,
              wins: <span className={participant.winsClassName}>{participant.wins}</span>,
            }))}
            pageSize={displayModel.topParticipantRows.length}
            showFooter={false}
          />
        </>
      )}
    </>
  )
}
