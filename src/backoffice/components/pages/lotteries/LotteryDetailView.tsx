import React, { useCallback, useMemo, useState } from 'react'
import { Button, Radio } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
import { lotteryDraws } from '@/backoffice/data'
import type { Lottery } from '@/backoffice/data/games/lotteryTypes'
import { LotteryStatusBadge, TypeBadge, TestModeBadge } from './components/Badges'
import { SectionHeader, DetailField } from './components/LotteryDetailHelpers'
import { TemplateParticipantsSection } from './TemplateParticipantsSection'
import { logger } from '@/shared/logger'
import {
  getCancelImpactSummary,
  getCancelTypeLabel,
  getClaimExpirationLabel,
  getGoldenTicketThresholdLabel,
  getLotteryDetailDates,
  getLotteryDrawStats,
  getLotteryStateFlags,
} from './lotteryDetailViewModel'
// ============================================================================
// Lottery Detail View Component (per PRD Stories 3, 4, 5)
// ============================================================================

export interface LotteryDetailViewProps {
  lottery: Lottery
  onBack: () => void
  onEdit: () => void
  onDuplicate: () => void
  onViewDraws: () => void
}

/**
 * Renders the Lottery Detail View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LotteryDetailView: React.FC<LotteryDetailViewProps> = ({
  lottery,
  onBack,
  onEdit,
  onDuplicate,
  onViewDraws,
}) => {
  // Cancel modal state (per PRD Story 5)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelType, setCancelType] = useState<'soft' | 'hard'>('soft')

  const drawStats = useMemo(() => getLotteryDrawStats(lottery.id, lotteryDraws), [lottery.id])
  const lotteryFlags = useMemo(() => getLotteryStateFlags(lottery), [lottery])
  const lotteryDates = useMemo(() => getLotteryDetailDates(lottery), [lottery])
  const cancelImpact = useMemo(
    () => getCancelImpactSummary(lottery, drawStats.activeDrawCount, cancelType),
    [cancelType, drawStats.activeDrawCount, lottery],
  )

  // Determine available actions per PRD Story 3 & 4
  const { isDraft, isActive, isEnded, isCancelled, isTerminalState, hasRealParticipants, canCancel } = lotteryFlags
  const handleCancel = useCallback(() => {
    logger.warn('Cancelling lottery:', lottery.id, 'Type:', cancelType)
    // In a real implementation, this would call an API
    setShowCancelModal(false)
  }, [lottery.id, cancelType])

  // Action handlers for lifecycle transitions (per PRD Story 4)
  const handleStartTest = useCallback(() => {
    logger.warn('Starting test for lottery:', lottery.id)
    // API call would transition: Draft -> Active (testMode=true)
  }, [lottery.id])

  const handleActivate = useCallback(() => {
    logger.warn('Activating lottery:', lottery.id)
    // API call would transition: Draft -> Active (testMode=false)
  }, [lottery.id])

  const handleGoLive = useCallback(() => {
    logger.warn('Going live for lottery:', lottery.id)
    // API call would set testMode=false for Active lottery
  }, [lottery.id])

  const handleResetToDraft = useCallback(() => {
    logger.warn('Resetting to draft:', lottery.id)
    // API call would transition: Active -> Draft
  }, [lottery.id])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center gap-4'>
        <Button
          data-testid='lottery-detail-view-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary transition-colors text-sm font-medium'
        >
          ← Back to Lotteries
        </Button>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Lottery: {lottery.displayName}</h2>
      </div>

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
        <div className='flex items-center justify-between px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
          <span className='text-sm font-medium text-bo-primary border-b-2 border-bo-primary pb-4 -mb-4.5'>Details</span>
          <div className='flex items-center gap-2'>
            {/* Per PRD Story 4: Action buttons based on status */}
            {isDraft && (
              <>
                <Button data-testid='lottery-detail-view-start-test' variant='warning' onClick={handleStartTest}>
                  🧪 Start Test
                </Button>
                <Button data-testid='lottery-detail-view-activate' variant='success' onClick={handleActivate}>
                  ✓ Activate
                </Button>
              </>
            )}
            {isActive && lottery.testMode && (
              <>
                <Button
                  data-testid='lottery-detail-view-reset-to-draft'
                  variant='secondary'
                  onClick={handleResetToDraft}
                >
                  ↩ Reset to Draft
                </Button>
                <Button data-testid='lottery-detail-view-go-live' variant='success' onClick={handleGoLive}>
                  🚀 Go Live
                </Button>
              </>
            )}
            {isActive && !lottery.testMode && !hasRealParticipants && (
              <Button
                data-testid='lottery-detail-view-reset-to-draft-2'
                variant='secondary'
                onClick={handleResetToDraft}
              >
                ↩ Reset to Draft
              </Button>
            )}
            {canCancel && (
              <Button
                data-testid='lottery-detail-view-show-cancel-modal'
                variant='danger'
                onClick={() => {
                  setShowCancelModal(true)
                }}
              >
                ⛔ Cancel Lottery
              </Button>
            )}
            <Button data-testid='lottery-detail-view-duplicate' variant='secondary' onClick={onDuplicate}>
              Duplicate
            </Button>
            <Button
              data-testid='lottery-detail-view-edit'
              variant='primary'
              onClick={onEdit}
              disabled={isTerminalState}
            >
              Edit Lottery
            </Button>
          </div>
        </div>

        {/* Cancelled Banner (per PRD Story 5) */}
        {isCancelled && (
          <div className='bg-bo-danger/10 border-b border-bo-danger/20 px-6 py-4'>
            <div className='flex items-center gap-2 text-bo-danger'>
              <span className='text-lg'>⛔</span>
              <span className='font-medium'>This lottery has been cancelled</span>
            </div>
            <div className='mt-2 grid grid-cols-3 gap-4 text-sm text-bo-danger'>
              <div>
                <span className='font-medium'>Type:</span> {getCancelTypeLabel(lottery.cancelType)}
              </div>
              {lottery.cancelledBy && (
                <div>
                  <span className='font-medium'>By:</span> {lottery.cancelledBy}
                </div>
              )}
              {lottery.cancelledAt && (
                <div>
                  <span className='font-medium'>At:</span> {lotteryDates.cancelledAt}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Ended Banner */}
        {isEnded && (
          <div className='bg-bo-gray-50 border-b border-bo-border-default px-6 py-4'>
            <div className='flex items-center gap-2 text-bo-text-primary'>
              <span className='text-lg'>✓</span>
              <span className='font-medium'>This lottery has ended</span>
            </div>
            <p className='mt-1 text-sm text-bo-text-secondary'>
              The lottery completed naturally when the end date was reached.
            </p>
          </div>
        )}

        <div className='p-6 flex flex-col gap-6'>
          <SectionHeader title='Basic Information' />
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            <DetailField label='ID' value={String(lottery.id)} />
            <DetailField label='Code' value={lottery.code} />
            <DetailField label='Internal Name' value={lottery.name} />
            <DetailField label='Display Name' value={lottery.displayName} />
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Type</span>
              <div className='flex'>
                <TypeBadge type={lottery.type} />
              </div>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Status</span>
              <div className='flex'>
                <LotteryStatusBadge status={lottery.status} testMode={lottery.testMode} />
              </div>
            </div>
            <DetailField label='Theme' value={lottery.themeName ?? 'None'} />
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Test Mode</span>
              <div className='flex'>
                <TestModeBadge testMode={lottery.testMode} />
              </div>
            </div>
          </div>

          {lottery.description && (
            <>
              <DetailField label='Description' value={lottery.description} />
            </>
          )}

          <SectionHeader title='Schedule' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <DetailField label='Start Date' value={lotteryDates.startAt} />
            <DetailField label='End Date' value={lotteryDates.endAt} />
            {Boolean(lottery.intervalMinutes) && (
              <DetailField label='Interval' value={`${String(lottery.intervalMinutes)} minutes`} />
            )}
          </div>

          <SectionHeader title='Ticket Configuration' />
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            <DetailField label='Normal Ticket Name' value={lottery.normalTicketDisplayName} />
            <DetailField label='Normal Ticket Particle Color' value={lottery.normalTicketParticleFontColor} />
            <DetailField label='Golden Tickets' value={lottery.goldenTicketsEnabled ? 'Enabled' : 'Disabled'} />
            {lottery.goldenTicketsEnabled && (
              <>
                <DetailField label='Golden Ticket Name' value={lottery.goldenTicketDisplayName} />
                <DetailField
                  label='Golden Ticket Threshold'
                  value={getGoldenTicketThresholdLabel(lottery.goldenTicketThreshold)}
                />
                <DetailField label='Final Draw Multiplier' value={lottery.goldenTicketFinalDrawMultiplier} />
              </>
            )}
          </div>

          <SectionHeader title='Rewards' />
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <DetailField label='Claim Expiration' value={getClaimExpirationLabel(lottery.claimExpirationMinutes)} />
          </div>

          <SectionHeader title='Draw Statistics' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6 items-center'>
            <DetailField label='Total Draws' value={String(drawStats.drawCount)} />
            <DetailField label='Active Draws' value={String(drawStats.activeDrawCount)} />
            {drawStats.drawCount > 0 && (
              <div>
                <Button
                  data-testid='lottery-detail-view-view-draws'
                  variant='secondary'
                  size='sm'
                  onClick={onViewDraws}
                >
                  View Draws ({String(drawStats.drawCount)}) →
                </Button>
              </div>
            )}
          </div>

          <TemplateParticipantsSection templateId={lottery.id} />

          <SectionHeader title='Metadata' />
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <DetailField label='Created' value={lotteryDates.createdAt} />
            <DetailField label='Modified' value={lotteryDates.modifiedAt} />
          </div>
        </div>
      </div>

      {/* Cancel Lottery Modal (per PRD Story 5) */}
      <Modal
        open={showCancelModal}
        onDismiss={() => {
          setShowCancelModal(false)
        }}
        title='Cancel Lottery'
        size='md'
        data-testid='lottery-cancel-modal'
        actions={
          <>
            <Button
              data-testid='lottery-detail-view-show-cancel-modal-2'
              variant='secondary'
              onClick={() => {
                setShowCancelModal(false)
              }}
            >
              Keep Lottery Active
            </Button>
            <Button data-testid='lottery-detail-view-cancel' variant='danger' onClick={handleCancel}>
              ⛔ Confirm Cancel
            </Button>
          </>
        }
      >
        <div className='flex flex-col gap-4'>
          <div className='bg-bo-danger/10 border border-bo-danger/20 rounded-lg p-4'>
            <div className='flex items-center gap-2 text-bo-danger'>
              <span className='text-lg'>⚠️</span>
              <span className='font-medium'>This action cannot be undone</span>
            </div>
            <p className='mt-2 text-sm text-bo-danger'>
              The lottery will be permanently cancelled. You cannot restart it. To run a similar lottery, use the
              Duplicate feature.
            </p>
          </div>

          <div className='flex flex-col gap-3'>
            <span className='text-sm font-medium text-bo-text-primary'>Cancel Type</span>

            <Radio
              name='cancelType'
              value='soft'
              checked={cancelType === 'soft'}
              onChange={() => {
                setCancelType('soft')
              }}
              inputClassName='mt-1'
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                cancelType === 'soft'
                  ? 'border-bo-primary bg-bo-blue-50'
                  : 'border-bo-border-default hover:bg-bo-gray-50'
              }`}
            >
              <div>
                <span className='font-medium text-bo-text-primary'>Soft Cancel</span>
                <p className='text-sm text-bo-text-secondary mt-1'>
                  Users can still claim existing unclaimed rewards. All tickets are voided and no new participants can
                  join.
                </p>
              </div>
            </Radio>

            <Radio
              name='cancelType'
              value='hard'
              checked={cancelType === 'hard'}
              onChange={() => {
                setCancelType('hard')
              }}
              inputClassName='mt-1'
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                cancelType === 'hard'
                  ? 'border-bo-danger bg-bo-danger/10'
                  : 'border-bo-border-default hover:bg-bo-gray-50'
              }`}
            >
              <div>
                <span className='font-medium text-bo-danger'>Hard Cancel</span>
                <p className='text-sm text-bo-text-secondary mt-1'>
                  All unclaimed rewards will be voided. Win inbox notifications for unclaimed rewards are removed. All
                  tickets are voided.
                </p>
              </div>
            </Radio>
          </div>

          <div className='bg-bo-gray-50 rounded-lg p-4 mt-2'>
            <div className='text-sm text-bo-text-secondary'>
              <strong>Impact Summary:</strong>
              <ul className='list-disc list-inside mt-2 space-y-1'>
                <li>{cancelImpact.activeDraws}</li>
                <li>{cancelImpact.participants}</li>
                {cancelImpact.shouldWarnUnclaimedRewards && (
                  <li className='text-bo-danger'>All unclaimed rewards will be voided</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
