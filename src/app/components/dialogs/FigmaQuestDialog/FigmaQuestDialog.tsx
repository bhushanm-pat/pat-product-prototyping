import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useFigmaDialogContainerSize, useFigmaZipAssets } from '@/app/components/dialogs/shared'
import { Modal, Text } from '@/app/components/ui'
import { statusToAssetKey, useQuestlineViewModel } from '@/app/questline-simulator'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { AnimationType } from '@/app/types/animationParameters'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import React, { useCallback, useMemo } from 'react'
import { logger } from '@/shared/logger'
import { QuestlineViewer } from './lib/components/QuestlineViewer'
import { ExtractedAssets, QuestState } from './lib/types'
import { extractQuestlineZip, revokeQuestlineAssetUrls } from './lib/utils/zipExtractor'

export interface FigmaQuestDialogProps {
  isOpen: boolean
  onClose: () => void
  animationType?: AnimationType
  replayTrigger?: number
  /** Optional questline ID for live data from registry */
  questlineId?: string | null
}

/**
 * Hook to get live quest states from the simulator, mapped to Figma asset keys.
 * Returns null if no active Figma-style questline.
 */
function useLiveFigmaQuestStates(questlineId: string | null): Record<string, QuestState> | null {
  const viewModel = useQuestlineViewModel(questlineId)

  return useMemo(() => {
    // Only use live data if there's an active Figma-style questline
    if (!viewModel.isActive || viewModel.visualStyle !== 'figma') {
      return null
    }

    // Map simulator quest statuses to Figma asset keys
    const questStates: Record<string, QuestState> = {}
    viewModel.quests.forEach((quest, index) => {
      // Use quest-N as the key (matching Figma export convention)
      const questKey = `quest-${String(index + 1)}`
      // Map our status to Figma's state naming (active instead of in_progress)
      questStates[questKey] = statusToAssetKey(quest.status)
    })

    return questStates
  }, [viewModel])
}

/**
 * Renders the Figma Quest Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FigmaQuestDialog: React.FC<FigmaQuestDialogProps> = ({
  isOpen,
  onClose,
  animationType = 'spring-physics',
  replayTrigger = 0,
  questlineId = null,
}) => {
  const { ref: containerRef, size: containerSize } = useFigmaDialogContainerSize(isOpen)

  const logThemeLoadError = useCallback((err: unknown) => {
    logger.warn('Theme load failed:', err)
  }, [])

  const {
    assets: extractedAssets,
    isLoading,
    error,
  } = useFigmaZipAssets<ExtractedAssets>({
    isOpen,
    sourceUrl: '/assets/questline-theme.zip',
    fileName: 'questline-theme.zip',
    extract: extractQuestlineZip,
    revoke: revokeQuestlineAssetUrls,
    fetchErrorMessage: 'Failed to fetch questline-theme.zip',
    unknownErrorMessage: 'Failed to load theme',
    onError: logThemeLoadError,
  })

  const { getParameters } = useAnimationParametersActions()

  // Get live quest states from simulator (if active Figma questline)
  const liveQuestStates = useLiveFigmaQuestStates(questlineId)

  const animationConfig = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='p-0 bg-transparent overflow-visible flex items-center justify-center'>
        <div ref={containerRef} className='w-full h-full min-h-[300px]'>
          {isLoading && <Text className='text-[var(--color-base-100)] text-center'>Loading theme...</Text>}
          {error && <Text className='text-[var(--color-error)] text-center'>Error: {error}</Text>}

          {extractedAssets && (
            <QuestlineViewer
              key={`${animationType}-${String(replayTrigger)}-${liveQuestStates ? 'live' : 'demo'}`}
              questlineData={extractedAssets.questlineData}
              assets={extractedAssets}
              questlineWidth={containerSize?.width ?? extractedAssets.questlineData.frameSize.width}
              questlineHeight={containerSize?.height ?? extractedAssets.questlineData.frameSize.height}
              animationConfig={animationConfig}
              onButtonClick={onClose}
              onClose={onClose}
              externalQuestStates={liveQuestStates ?? undefined}
            />
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}
