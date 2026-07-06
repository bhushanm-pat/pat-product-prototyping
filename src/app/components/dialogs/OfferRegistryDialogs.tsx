/**
 * OfferRegistryDialogs Component
 *
 * Hosts selected-offer registry dialogs for chain offer and questline flows.
 * Keeps ID-scoped claim handlers next to the dialogs that use them.
 *
 * @module OfferRegistryDialogs
 */

import { lazy, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import type { AnimationType } from '@/app/animations/revealAnimations'
import { useChainOfferActions } from '@/app/chainoffer-simulator'
import { SequentialSlimQuestLineDialogHost } from '@/app/components/dialogs/SequentialSlimQuestLineDialog/SequentialSlimQuestLineDialogHost'
import { useChainOfferDialogProps, useQuestlineDialogProps } from '@/app/components/dialogs/globalDialogHelpers'
import { getDialogType, useQuestlineActions, useQuestlineConfig } from '@/app/questline-simulator'
import { useFlashOfferActions } from '@/app/stores/offers/useFlashOfferStore'
import { useOfferDialogState, useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'

const ChainOfferDialog = lazy(() =>
  import('@/app/components/dialogs/ChainOfferDialog/ChainOfferDialog').then((m) => ({ default: m.ChainOfferDialog })),
)
const QuestLineDialog = lazy(() =>
  import('@/app/components/dialogs/QuestLineDialog/QuestLineDialog').then((m) => ({ default: m.QuestLineDialog })),
)
const SimpleQuestDialog = lazy(() =>
  import('@/app/components/dialogs/SimpleQuestDialog').then((m) => ({ default: m.SimpleQuestDialog })),
)
const FigmaQuestDialog = lazy(() =>
  import('@/app/components/dialogs/FigmaQuestDialog/FigmaQuestDialog').then((m) => ({ default: m.FigmaQuestDialog })),
)
const FigmaChainOfferDialog = lazy(() =>
  import('@/app/components/dialogs/FigmaChainOfferDialog').then((m) => ({ default: m.FigmaChainOfferDialog })),
)

interface OfferRegistryDialogsProps {
  /** Selected reveal animation for registry-backed dialogs. */
  animationType: AnimationType
  /** Replay counter used as part of keyed dialog remounts. */
  replayTrigger: number
}

/**
 * Renders chain offer and questline dialogs backed by the selected-offer registry.
 *
 * @param props - Selected animation metadata from the global animation store
 * @returns Registry-backed offer dialog host
 *
 * @example
 * ```tsx
 * <OfferRegistryDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />
 * ```
 */
export function OfferRegistryDialogs({ animationType, replayTrigger }: OfferRegistryDialogsProps) {
  const { isOpen, selectedOfferId, selectedOfferType, dialogType, closeOffer } = useOfferDialogState()
  const { selectOffer } = useSelectedOfferActions()
  const { claimItem } = useChainOfferActions()
  const { claimQuestReward, claimBonusReward } = useQuestlineActions()
  const { triggerEvaluation: triggerFlashOffer } = useFlashOfferActions()
  const navigate = useNavigate()

  const chainOfferProps = useChainOfferDialogProps(selectedOfferType === 'chainOffer' ? selectedOfferId : null)
  const questlineProps = useQuestlineDialogProps(selectedOfferType === 'questline' ? selectedOfferId : null)
  const linkedQuestlineId = questlineProps?.linkBackToSelectedQuestlineTemplateCode ?? null
  const linkedQuestlineConfig = useQuestlineConfig(linkedQuestlineId)

  const handleItemButtonClick = useCallback(
    (itemId: string) => {
      if (selectedOfferId && selectedOfferType === 'chainOffer') {
        const result = claimItem(selectedOfferId, itemId)
        if (result.success) {
          triggerFlashOffer()
        }
      }
    },
    [selectedOfferId, selectedOfferType, claimItem, triggerFlashOffer],
  )

  const handleQuestAction = useCallback(
    (questCode: string, action: 'go' | 'claim') => {
      switch (action) {
        case 'go':
          void navigate('/game')
          closeOffer()
          break
        case 'claim':
          if (selectedOfferId && selectedOfferType === 'questline') {
            const indexMatch = questCode.match(/quest-(\d+)/)
            if (indexMatch?.[1]) {
              const questIndex = parseInt(indexMatch[1], 10)
              claimQuestReward(selectedOfferId, questIndex)
            }
          }
          break
      }
    },
    [selectedOfferId, selectedOfferType, claimQuestReward, navigate, closeOffer],
  )

  const handleClaimBonus = useCallback(() => {
    if (selectedOfferId && selectedOfferType === 'questline') {
      claimBonusReward(selectedOfferId)
    }
  }, [selectedOfferId, selectedOfferType, claimBonusReward])

  const handleQuestlineHeaderLinkClick = useCallback(() => {
    if (!linkedQuestlineId || !linkedQuestlineConfig) return
    selectOffer(
      linkedQuestlineId,
      'questline',
      getDialogType(linkedQuestlineConfig.visualStyle, linkedQuestlineConfig.quests.length),
    )
  }, [linkedQuestlineConfig, linkedQuestlineId, selectOffer])

  const chainOfferKey = `chain-offer-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`
  const questlineKey = `questline-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`
  const simpleQuestKey = `simple-quest-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`
  const figmaQuestKey = `figma-quest-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`

  return (
    <>
      {isOpen && dialogType === 'chainOffer' && chainOfferProps && (
        <ChainOfferDialog
          key={chainOfferKey}
          {...chainOfferProps}
          isOpen={true}
          onClose={closeOffer}
          onItemButtonClick={handleItemButtonClick}
          animationType={animationType}
        />
      )}

      {isOpen && dialogType === 'questline' && questlineProps && (
        <QuestLineDialog
          key={questlineKey}
          {...questlineProps}
          isOpen={true}
          onClose={closeOffer}
          onQuestAction={handleQuestAction}
          onClaimBonus={handleClaimBonus}
          animationType={animationType}
        />
      )}

      {isOpen && dialogType === 'simpleQuest' && questlineProps && (
        <SimpleQuestDialog
          key={simpleQuestKey}
          {...questlineProps}
          isOpen={true}
          onClose={closeOffer}
          onQuestAction={handleQuestAction}
          onClaimBonus={handleClaimBonus}
          animationType={animationType}
        />
      )}

      <SequentialSlimQuestLineDialogHost
        isActive={isOpen && dialogType === 'sequentialSlimQuest'}
        dialogKey={`sequential-slim-quest-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`}
        questlineProps={questlineProps}
        onClose={closeOffer}
        onHeaderLinkClick={handleQuestlineHeaderLinkClick}
        onQuestAction={handleQuestAction}
        onClaimBonus={handleClaimBonus}
        animationType={animationType}
      />

      {isOpen && dialogType === 'figmaQuest' && (
        <FigmaQuestDialog
          key={figmaQuestKey}
          isOpen={true}
          onClose={closeOffer}
          animationType={animationType}
          replayTrigger={replayTrigger}
          questlineId={selectedOfferId}
        />
      )}

      {isOpen && dialogType === 'figmaChainOffer' && (
        <FigmaChainOfferDialog
          key={`figma-chain-offer-${selectedOfferId ?? 'none'}-${String(replayTrigger)}`}
          isOpen={true}
          onClose={closeOffer}
          animationType={animationType}
          replayTrigger={replayTrigger}
          chainOfferId={selectedOfferId}
        />
      )}
    </>
  )
}
