import React, { useState, useMemo } from 'react'
import { Button, Divider, ModelBadge, Table, type ColumnConfig } from '@/backoffice/components/ui'
import { lotteryDraws, lotteryParticipations } from '@/backoffice/data'
import type { LotteryPrizeBucket } from '@/backoffice/data/games/lotteryTypes'
import { DrawStatusBadge } from './components/Badges'
import { getDrawDetailSummary, getDrawPrizeBucketRows, getDrawWinnerRows, getDrawWinners } from './drawDetailViewModel'

type DrawDetailTab = 'prizes' | 'winners'

const PRIZE_BUCKET_COLUMNS: ColumnConfig[] = [
  { key: 'rankRange', label: 'Rank Range', sortable: false },
  { key: 'displayName', label: 'Display Name', sortable: false },
  { key: 'rewards', label: 'Rewards', sortable: false },
]

const WINNER_COLUMNS: ColumnConfig[] = [
  { key: 'rank', label: 'Rank', sortable: false },
  { key: 'accountId', label: 'User Account ID', sortable: false },
  { key: 'totalTickets', label: 'Tickets for Draw', sortable: false },
  { key: 'reward', label: 'Reward(s) Won', sortable: false },
  { key: 'claimed', label: 'Claimed', sortable: false },
]

interface DrawDetailViewProps {
  draw: (typeof lotteryDraws)[0]
  prizeBuckets: LotteryPrizeBucket[]
  onBack: () => void
  onViewTemplate: () => void
  onViewPlayer: (accountId: string) => void
}

/**
 * Renders the Draw Detail View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DrawDetailView: React.FC<DrawDetailViewProps> = ({
  draw,
  prizeBuckets,
  onBack,
  onViewTemplate,
  onViewPlayer,
}) => {
  // PRD AC#6: Two tabs - Prize Configuration, Winners
  const [activeTab, setActiveTab] = useState<DrawDetailTab>('prizes')

  // Get winners only (PRD AC#5)
  const winners = useMemo(() => {
    return getDrawWinners(draw.id, lotteryParticipations)
  }, [draw.id])
  const prizeBucketRows = useMemo(() => getDrawPrizeBucketRows(prizeBuckets), [prizeBuckets])
  const winnerRows = useMemo(() => getDrawWinnerRows(winners), [winners])
  const summary = useMemo(() => getDrawDetailSummary(draw), [draw])

  // PRD AC#7: Check if draw is completed
  const isDrawCompleted = draw.status === 'COMPLETED'

  return (
    <div className='flex flex-col gap-6'>
      {/* PRD AC#8: Back navigation */}
      <div className='flex items-center gap-4'>
        <Button
          data-testid='draw-detail-view-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary transition-colors text-sm font-medium'
        >
          &larr; Back to Draws
        </Button>
        <h2 className='text-xl font-semibold text-bo-text-primary'>
          Draw: {draw.templateName} #{String(draw.drawNumber)}
        </h2>
      </div>

      {/* PRD AC#2: Draw summary (always visible) */}
      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6'>
        <div className='flex flex-col gap-4'>
          <h3 className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>Draw Summary</h3>
          <Divider variant='info' />
        </div>
        <div className='grid grid-cols-2 md:grid-cols-4 gap-6 mt-4'>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Lottery Name</span>
            <span className='text-sm text-bo-text-primary'>
              {draw.templateName}{' '}
              <Button
                data-testid='draw-detail-view-view-template'
                variant='link'
                className='text-bo-primary hover:underline'
                onClick={onViewTemplate}
              >
                (View &rarr;)
              </Button>
            </span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Draw Index</span>
            <span className='text-sm text-bo-primary font-medium'>#{String(draw.index)}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Draw Date/Time</span>
            <span className='text-sm text-bo-text-primary'>{summary.drawAt}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Status</span>
            <div className='flex'>
              <DrawStatusBadge status={draw.status} />
            </div>
          </div>
        </div>

        {/* PRD AC#3: Statistics */}
        <div className='flex flex-col gap-4 mt-6'>
          <h3 className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>Statistics</h3>
          <Divider variant='subtle' />
        </div>
        <div className='grid grid-cols-3 gap-6 mt-4'>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Total Participants</span>
            <span className='text-sm text-bo-text-primary'>{summary.totalParticipants}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Total Tickets Entered</span>
            <span className='text-sm text-bo-text-primary'>{summary.totalTicketsEntered}</span>
          </div>
          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-bo-text-secondary'>Total Winners</span>
            <span className='text-sm text-bo-success font-medium'>{summary.totalWinners}</span>
          </div>
        </div>
      </div>

      {/* PRD AC#6: Tabs for Prize Configuration and Winners */}
      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
        <div className='flex items-center px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
          <div className='flex gap-6'>
            <Button
              data-testid='draw-detail-view-active-tab'
              variant='ghost'
              className={`text-sm font-medium pb-4 -mb-4.5 border-b-2 transition-colors ${
                activeTab === 'prizes'
                  ? 'text-bo-primary border-bo-primary'
                  : 'text-bo-text-secondary border-transparent hover:text-bo-text-primary'
              }`}
              onClick={() => {
                setActiveTab('prizes')
              }}
            >
              Prize Configuration
            </Button>
            <Button
              data-testid='draw-detail-view-active-tab-2'
              variant='ghost'
              className={`text-sm font-medium pb-4 -mb-4.5 border-b-2 transition-colors ${
                activeTab === 'winners'
                  ? 'text-bo-primary border-bo-primary'
                  : 'text-bo-text-secondary border-transparent hover:text-bo-text-primary'
              }`}
              onClick={() => {
                setActiveTab('winners')
              }}
            >
              Winners ({winners.length})
            </Button>
          </div>
        </div>

        <div className='p-6'>
          {/* PRD AC#4: Prize Table Configuration (read-only) */}
          {activeTab === 'prizes' && (
            <>
              {prizeBucketRows.length > 0 ? (
                <Table
                  columns={PRIZE_BUCKET_COLUMNS}
                  data={prizeBucketRows.map((bucket) => ({
                    id: bucket.id,
                    rankRange: bucket.rankRange,
                    displayName: bucket.displayName,
                    rewards: (
                      <div className='flex flex-wrap gap-2'>
                        {bucket.rewards.map((reward, idx) => (
                          <ModelBadge key={`${reward.label}-${String(idx)}`} badge={reward} />
                        ))}
                      </div>
                    ),
                  }))}
                  pageSize={prizeBucketRows.length}
                  showFooter={false}
                />
              ) : (
                <div className='flex flex-col items-center justify-center py-12 text-bo-text-muted bg-bo-gray-50/50 rounded-md border border-dashed border-bo-border-default'>
                  <p>No prize configuration for this draw.</p>
                </div>
              )}
            </>
          )}

          {/* PRD AC#5: Winners list */}
          {activeTab === 'winners' && (
            <>
              {/* PRD AC#7: Show message if draw not completed */}
              {!isDrawCompleted ? (
                <div className='flex flex-col items-center justify-center py-12 text-bo-text-muted bg-bo-gray-50/50 rounded-md border border-dashed border-bo-border-default'>
                  <p className='text-lg font-medium'>Draw not yet completed</p>
                  <p className='text-sm mt-1'>Winners will be shown after the draw is complete.</p>
                </div>
              ) : winnerRows.length > 0 ? (
                <Table
                  columns={WINNER_COLUMNS}
                  data={winnerRows.map((winner) => ({
                    id: winner.id,
                    rank: <span className='font-medium'>{winner.rankLabel}</span>,
                    accountId: (
                      <Button
                        data-testid='draw-detail-view-view-player'
                        variant='link'
                        className='text-bo-primary hover:underline'
                        onClick={() => {
                          onViewPlayer(winner.accountId)
                        }}
                      >
                        {winner.accountId} &rarr;
                      </Button>
                    ),
                    totalTickets: winner.totalTickets,
                    reward: winner.rewardText ? (
                      <div className='flex flex-wrap gap-1'>
                        <span className='text-xs'>{winner.rewardText}</span>
                      </div>
                    ) : (
                      '-'
                    ),
                    claimed: <span className={winner.claimedClassName}>{winner.claimedLabel}</span>,
                  }))}
                  pageSize={winnerRows.length}
                  showFooter={false}
                />
              ) : (
                <div className='flex flex-col items-center justify-center py-12 text-bo-text-muted bg-bo-gray-50/50 rounded-md border border-dashed border-bo-border-default'>
                  <p>No winners for this draw.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
