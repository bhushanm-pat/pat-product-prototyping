/**
 * DealHistoryDialog
 *
 * Displays a creator's full deal history inside the standard PlayFame modal.
 * Sorted newest-first so creators immediately see their current deal at the top.
 *
 * Layout mirrors the InboxDialog pattern:
 * - Modal → Modal.Content (with CSS class) → Modal.Header → scrollable body
 * - Flex-row layout per row (no raw HTML table)
 * - Own CSS file imported here; globally registered via index.css
 */

import { Modal } from '@/app/components/ui/Modal/Modal'
import { formatDealPeriodRange } from '@/app/utils/creatorEarnings'
import type { DealPeriod } from '@/app/types/creator'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface DealHistoryDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** Callback when the dialog should close */
  onClose: () => void
  /** Full deal history for this creator */
  dealHistory: DealPeriod[]
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * DealHistoryDialog - Shows a creator's deal history in the standard PlayFame modal.
 *
 * @param props - {@link DealHistoryDialogProps}
 * @example
 * ```tsx
 * <DealHistoryDialog
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   dealHistory={creator.dealHistory}
 * />
 * ```
 */
export function DealHistoryDialog({ isOpen, onClose, dealHistory }: DealHistoryDialogProps) {
  const sorted = [...dealHistory].sort((a, b) => b.startDate.localeCompare(a.startDate))

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Content className='deal-history-dialog'>
        <Modal.Header>
          <h2 className='deal-history-dialog__title'>Deal History</h2>
        </Modal.Header>

        <div className='deal-history-dialog__body'>
          {sorted.length === 0 ? (
            <p className='deal-history-dialog__empty'>No deal history available.</p>
          ) : (
            <>
              {/* Column label row */}
              <div className='deal-history-dialog__header-row' aria-hidden='true'>
                <span className='deal-history-dialog__col deal-history-dialog__col--period'>Period</span>
                <span className='deal-history-dialog__col deal-history-dialog__col--value'>Rev Share</span>
                <span className='deal-history-dialog__col deal-history-dialog__col--value'>Fixed Fee</span>
              </div>

              {/* Data rows */}
              {sorted.map((period) => {
                const isActive = period.endDate === null
                return (
                  <div
                    key={period.id}
                    className={
                      isActive
                        ? 'deal-history-dialog__row deal-history-dialog__row--active'
                        : 'deal-history-dialog__row'
                    }
                  >
                    <div className='deal-history-dialog__cell deal-history-dialog__cell--period'>
                      <span>{formatDealPeriodRange(period)}</span>
                      {isActive && (
                        <span className='deal-history-dialog__badge' aria-label='Current deal'>
                          Current
                        </span>
                      )}
                    </div>
                    <div className='deal-history-dialog__cell deal-history-dialog__cell--value'>
                      {period.revSharePercent}%
                    </div>
                    <div className='deal-history-dialog__cell deal-history-dialog__cell--value'>
                      {`$${period.fixedFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>

        <p className='deal-history-dialog__footnote'>
          Deal history is subject to your affiliate agreement. Contact your account manager for questions.
        </p>
      </Modal.Content>
    </Modal>
  )
}
