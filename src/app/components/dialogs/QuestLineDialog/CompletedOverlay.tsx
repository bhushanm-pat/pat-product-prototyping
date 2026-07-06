import { Text } from '@/app/components/ui'

export interface CompletedOverlayProps {
  hasRewards: boolean
}

/**
 * CompletedOverlay - Native styling reference (QuestComponent/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - overlayClaimed: bg #2318459A (questLineClaimedOverlay), borderRadius: 8
 * - overlayClaimedText: color #c6ff77 (accentSecondary), fontSize: 16, fontWeight: 700
 */

export const CompletedOverlay = ({ hasRewards }: CompletedOverlayProps) => {
  const statusText = hasRewards ? 'Claimed' : 'Quest Done'

  return (
    <>
      {/* Native: overlayClaimed { bg: #2318459A, borderRadius: 8, absoluteFill, zIndex: 2 } */}
      <div
        className='quest-card__completed-overlay absolute inset-0 rounded-lg bg-[var(--color-questline-claimed-overlay)] z-[2]'
        role='status'
        aria-label={`Quest completed: ${statusText}`}
      />
      <div
        className='quest-card__completed-label flex flex-row justify-end items-center absolute right-0 top-0 p-2 gap-1.5 z-[3]'
        aria-hidden='true'
      >
        {/* Native: overlayClaimedText { color: #c6ff77 (accentSecondary), fontSize: 16, fontWeight: 700 } */}
        <div className='flex items-center justify-center font-bold w-4 h-4 text-[var(--color-green-400)]'>✓</div>
        <Text variant='body' weight='bold' className='text-base text-[var(--color-green-400)]'>
          {statusText}
        </Text>
      </div>
    </>
  )
}
