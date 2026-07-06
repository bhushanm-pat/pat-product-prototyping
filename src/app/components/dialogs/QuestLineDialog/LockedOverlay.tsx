import { Text } from '@/app/components/ui'

/**
 * LockedOverlay - Native styling reference (QuestComponent/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - overlayLockedBlur: absoluteFill, borderRadius: 8, zIndex: 2, blurType: dark
 * - overlayLocked: absoluteFill, padding: 8, justifyContent: center, alignItems: center, borderRadius: 8, zIndex: 3
 * - overlayLockedText: color #EFD7FA (subTextLight), fontSize: 16, fontWeight: 400, marginTop: 4
 */

export const LockedOverlay = () => {
  return (
    <div
      className='quest-card__locked-overlay absolute inset-0 flex flex-col justify-center items-center rounded-lg backdrop-blur-sm bg-[var(--color-base-5)]/90 p-2 gap-1 z-[2]'
      role='status'
      aria-label='Quest locked. Complete previous quests to unlock.'
    >
      {/* Native: icon scaled to ~34x35 */}
      <img
        src='/assets/images/questlines/locked-overlay.svg'
        alt=''
        className='quest-card__locked-icon drop-shadow-[var(--shadow-text)] w-[34px] h-[35px]'
        aria-hidden='true'
      />
      {/* Native: overlayLockedText { color: #EFD7FA (subTextLight), fontSize: 16, fontWeight: 400, marginTop: 4 } */}
      <Text
        variant='body'
        className='quest-card__locked-text text-center text-base font-normal mt-1 text-[var(--color-base-60)]'
        aria-hidden='true'
      >
        Complete previous quests to unlock
      </Text>
    </div>
  )
}
