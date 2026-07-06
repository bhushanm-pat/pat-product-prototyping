import { lazy } from 'react'
import type { AnimationType } from '@/app/animations/revealAnimations'
import type { QuestLineDialogProps } from '@/app/types/questline'

const SequentialSlimQuestLineDialog = lazy(() =>
  import('@/app/components/dialogs/SequentialSlimQuestLineDialog').then((m) => ({
    default: m.SequentialSlimQuestLineDialog,
  })),
)

interface SequentialSlimQuestLineDialogHostProps {
  isActive: boolean
  dialogKey: string
  questlineProps: QuestLineDialogProps | null
  onClose: () => void
  onHeaderLinkClick: () => void
  onQuestAction: QuestLineDialogProps['onQuestAction']
  onClaimBonus: QuestLineDialogProps['onClaimBonus']
  animationType: AnimationType
}

/**
 * Renders the Sequential Slim Quest Line Dialog Host mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SequentialSlimQuestLineDialogHost({
  isActive,
  dialogKey,
  questlineProps,
  onClose,
  onHeaderLinkClick,
  onQuestAction,
  onClaimBonus,
  animationType,
}: SequentialSlimQuestLineDialogHostProps) {
  if (!isActive || !questlineProps) return null

  return (
    <SequentialSlimQuestLineDialog
      key={dialogKey}
      {...questlineProps}
      isOpen={true}
      onClose={onClose}
      onHeaderLinkClick={onHeaderLinkClick}
      onQuestAction={onQuestAction}
      onClaimBonus={onClaimBonus}
      animationType={animationType}
    />
  )
}
