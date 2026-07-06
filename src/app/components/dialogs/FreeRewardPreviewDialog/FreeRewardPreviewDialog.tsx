/**
 * FreeRewardPreviewDialog
 *
 * Modal that renders the free-reward result view inside the phone mock.
 * Reads state from `useFreeRewardPreviewStore`, so the demo-ui editor
 * controls drive what's shown. Uses the app's Modal (portals into the
 * PlayFame container) so the global FireworkOverlay and brand tokens apply
 * correctly.
 */

import React from 'react'
import { Modal } from '@/app/components/ui'
import { FreeRewardView } from '@/app/components/reward-view'
import { useFreeRewardPreviewActions, useFreeRewardPreviewData } from '@/app/stores/features/useFreeRewardPreviewStore'

/**
 * Renders the Free Reward Preview Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FreeRewardPreviewDialog: React.FC = () => {
  const { isOpen, prizes, replayKey } = useFreeRewardPreviewData()
  const { close, replay } = useFreeRewardPreviewActions()

  if (!isOpen) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      size='full'
      showCloseButton
      closeOnBackdropClick
      closeOnEscape
      backdropClassName='!bg-[var(--color-random-reward-backdrop)]'
    >
      <Modal.Content className='!p-0 overflow-visible !bg-transparent !shadow-none !border-none w-full max-h-full overflow-y-auto'>
        <div className='relative w-full min-h-[300px] flex items-center justify-center py-8'>
          <FreeRewardView key={replayKey} prizes={prizes} onCollect={replay} />
        </div>
      </Modal.Content>
    </Modal>
  )
}
