/**
 * RandomRewardDialogs Component
 *
 * Hosts random reward list, placement, and wheel dialogs.
 * Keeps wheel claim side effects with the reward dialog flow.
 *
 * @module RandomRewardDialogs
 */

import { lazy, useCallback, useMemo } from 'react'

import type { AnimationType } from '@/app/animations/revealAnimations'
import { playAppSound } from '@/app/audio/appAudioManager'
import { useBrand } from '@/app/brands'
import { RandomRewardPlacement } from '@/app/components/dialogs/RandomRewardPlacement'
import { RandomRewardsListDialog } from '@/app/components/dialogs/RandomRewardsListDialog'
import { routeRandomRewardPrizes } from '@/app/rewards/randomRewardPrizeRewards'
import { useFlashOfferActions } from '@/app/stores/offers/useFlashOfferStore'
import { getPrizeTableItemByWinningIndex } from '@/app/types/random-reward'
import {
  useIsListDialogOpen,
  useIsPlacementOpen,
  useIsWheelOpen,
  usePlacementReward,
  useRandomRewardActions,
  useRewardsMap,
  useWheelReward,
  useWheelState,
} from '@/app/stores/features/useRandomRewardStore'

const FigmaWheelDialog = lazy(() =>
  import('@/app/components/dialogs/FigmaWheelDialog').then((m) => ({ default: m.FigmaWheelDialog })),
)
const WheelOfFortuneDialog = lazy(() =>
  import('@/app/components/dialogs/WheelOfFortuneDialog').then((m) => ({ default: m.WheelOfFortuneDialog })),
)

interface RandomRewardDialogsProps {
  /** Selected reveal animation for random reward dialogs. */
  animationType: AnimationType
  /** Replay counter used as part of keyed dialog remounts. */
  replayTrigger: number
}

/**
 * Renders random reward dialogs backed by the random reward store.
 *
 * @param props - Selected animation metadata from the global animation store
 * @returns Random reward dialog host
 *
 * @example
 * ```tsx
 * <RandomRewardDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />
 * ```
 */
export function RandomRewardDialogs({ animationType, replayTrigger }: RandomRewardDialogsProps) {
  const brand = useBrand()
  const brandDomain = brand.domain ?? 'playfame.com'
  const { triggerEvaluation: triggerFlashOffer } = useFlashOfferActions()

  const isWheelOpen = useIsWheelOpen()
  const wheelReward = useWheelReward()
  const { rewardCode: wheelRewardCode } = useWheelState()
  const isPlacementOpen = useIsPlacementOpen()
  const placementReward = usePlacementReward()
  const isListDialogOpen = useIsListDialogOpen()
  const rewardsMap = useRewardsMap()
  const assignedRewards = useMemo(
    () => Array.from(rewardsMap.values()).filter((reward) => reward.status === 'assigned'),
    [rewardsMap],
  )
  const {
    openWheel,
    closeWheel,
    startSpin,
    claimReward: claimRandomReward,
    hidePlacement,
    closeListDialog,
  } = useRandomRewardActions()

  const handlePlacementOpen = useCallback(() => {
    if (placementReward) {
      openWheel(placementReward.code)
    }
  }, [placementReward, openWheel])

  const handleListDialogOpenReward = useCallback(
    (rewardCode: string) => {
      closeListDialog()
      openWheel(rewardCode)
    },
    [closeListDialog, openWheel],
  )

  const handleWheelSpinStart = useCallback(() => {
    startSpin()
  }, [startSpin])

  const handleWheelComplete = useCallback(() => {
    if (wheelRewardCode) {
      claimRandomReward(wheelRewardCode)
      playAppSound('reward.win')
      triggerFlashOffer()
      if (wheelReward) {
        const wonItem = getPrizeTableItemByWinningIndex(wheelReward.prizeTable, wheelReward.winningItemIndex)
        if (!wonItem) return
        routeRandomRewardPrizes(wonItem.prizes, brand.id)
      }
    }
  }, [brand.id, wheelRewardCode, wheelReward, claimRandomReward, triggerFlashOffer])

  const randomRewardKey = `random-reward-${wheelRewardCode ?? 'none'}-${String(replayTrigger)}`
  const randomRewardsListKey = `random-rewards-list-${String(replayTrigger)}`

  return (
    <>
      <RandomRewardsListDialog
        key={randomRewardsListKey}
        isOpen={isListDialogOpen}
        rewards={assignedRewards}
        onOpenReward={handleListDialogOpenReward}
        onClose={closeListDialog}
        animationType={animationType}
      />

      <RandomRewardPlacement
        isOpen={isPlacementOpen}
        reward={placementReward}
        onOpen={handlePlacementOpen}
        onDismiss={hidePlacement}
      />

      {isWheelOpen && wheelReward && wheelReward.theme === 'figma_wheel' && (
        <FigmaWheelDialog
          key={`figma-${randomRewardKey}`}
          isOpen={true}
          reward={wheelReward}
          onClose={closeWheel}
          onSpinStart={handleWheelSpinStart}
          onComplete={handleWheelComplete}
          animationType={animationType}
          replayTrigger={replayTrigger}
        />
      )}

      {isWheelOpen && wheelReward && wheelReward.theme !== 'figma_wheel' && (
        <WheelOfFortuneDialog
          key={randomRewardKey}
          isOpen={true}
          reward={wheelReward}
          onClose={closeWheel}
          onSpinStart={handleWheelSpinStart}
          onComplete={handleWheelComplete}
          animationType={animationType}
          termsUrl={`https://www.${brandDomain}/terms`}
        />
      )}
    </>
  )
}
