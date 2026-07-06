import type { LockedLotterySummary } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

interface TemplateFormWarningsProps {
  isActiveLotteryWarning: boolean
  isLocked: boolean
  lockedSummary: LockedLotterySummary
}

/**
 * Presents mutually exclusive lock and active-lottery warnings above editable template fields.
 */
export function TemplateFormWarnings({ isActiveLotteryWarning, isLocked, lockedSummary }: TemplateFormWarningsProps) {
  return (
    <>
      {isLocked && (
        <div className='bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg p-4'>
          <div className='flex items-center gap-2 text-bo-amber-500'>
            <span className='text-lg'>🔒</span>
            <span className='font-medium'>Template is locked</span>
          </div>
          <p className='mt-2 text-sm text-bo-amber-500'>
            This lottery has started, is not yet ended, and has participants. Core fields (code, type, schedule, ticket
            earning events) cannot be modified. You can still edit display settings, placements, and themes.
          </p>
          <div className='mt-3 flex gap-4 text-xs text-bo-amber-500'>
            <span>Started: {lockedSummary.startAt}</span>
            <span>Participants: {lockedSummary.participants}</span>
            {lockedSummary.endAt && <span>Ends: {lockedSummary.endAt}</span>}
          </div>
        </div>
      )}
      {isActiveLotteryWarning && !isLocked && (
        <div className='bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg p-4'>
          <div className='flex items-center gap-2 text-bo-amber-500'>
            <span className='text-lg'>⚠️</span>
            <span className='font-medium'>Warning: This lottery is active. Changes may affect ongoing draws.</span>
          </div>
        </div>
      )}
    </>
  )
}
