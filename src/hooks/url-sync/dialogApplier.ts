/**
 * Dialog URL State Applier
 *
 * Applies app feature and dialog URL parameters to app-domain stores.
 *
 * @module hooks/url-sync/dialogApplier
 */

import { isDialogId, isFigmaThemeId, isWheelThemeId, type DialogParam, type UrlParams } from '@/utils/urlParams'
import { useBrandStore } from '@/app/brands'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator'
import {
  FIGMA_CHAIN_OFFER_CLASSIC_CONFIG,
  FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG,
  FIGMA_CHAIN_OFFER_CONFIG,
  PRESET_IDS,
  SEQUENTIAL_SLIM_QUEST_CONFIG,
} from '@/app/data/presets'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { resolveFlashOffer, pickRandomFlashOffer } from '@/app/data/getFlashOffers'
import { createRandomReward, PRIZE_TABLE_PRESETS } from '@/app/data/mockRandomRewards'
import { useFigmaChainOfferDisplayStore } from '@/app/stores/offers/useFigmaChainOfferDisplayStore'
import { useFlashOfferStore } from '@/app/stores/offers/useFlashOfferStore'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useRandomRewardStore } from '@/app/stores/features/useRandomRewardStore'
import { useSelectedOfferStore } from '@/app/stores/offers/useSelectedOffer'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { getStableUrlWheelWinningIndex } from './dialogApplierModel'

const LEGACY_DIALOGS_TO_CLOSE = [
  'chainOffer',
  'questline',
  'simpleQuest',
  'figmaQuest',
  'loyalty',
  'lowOnFunds',
  'randomReward',
  'dailyBonus',
  'freeSpins',
  'purchaseSuccess',
  'purchaseError',
  'search',
  'welcome',
] as const

function closeRegistryOfferDialog(): void {
  useSelectedOfferStore.getState().closeOffer()
}

function closeRandomRewardDialogs(): void {
  const rewardStore = useRandomRewardStore.getState()
  rewardStore.closeListDialog()
  rewardStore.hidePlacement()
  rewardStore.closeWheel()
}

function closeLotteryDialog(): void {
  useLotteryStore.getState().closeDialog()
}

function closeFlashOfferDialog(): void {
  useFlashOfferStore.getState().reset()
}

function closeLegacyDialogs(): void {
  const uiStore = useUIStore.getState()
  for (const dialog of LEGACY_DIALOGS_TO_CLOSE) {
    uiStore.closeDialog(dialog)
  }
}

function closeAppPopups(): void {
  closeRegistryOfferDialog()
  closeRandomRewardDialogs()
  closeLotteryDialog()
  closeFlashOfferDialog()
  closeLegacyDialogs()
}

function applyLotteryDialog(): void {
  closeAppPopups()
  useLotteryStore.getState().openDialog()
}

function applyFigmaChainOfferDialog(params: Partial<UrlParams>): void {
  closeAppPopups()

  const figmaThemeMode = params.ft && isFigmaThemeId(params.ft) ? params.ft : 'classic'
  const activeBrandId = useBrandStore.getState().activeBrandId
  const figmaConfig =
    figmaThemeMode === 'dynamic'
      ? FIGMA_CHAIN_OFFER_CONFIG
      : activeBrandId === 'jackpota'
        ? FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG
        : FIGMA_CHAIN_OFFER_CLASSIC_CONFIG
  const chainRegistry = useChainOfferRegistry.getState()
  const figmaOfferId = `url-figma-chainoffer-${figmaThemeMode}`

  if (chainRegistry.items.has(figmaOfferId)) {
    chainRegistry.remove(figmaOfferId)
  }
  chainRegistry.create(figmaOfferId, figmaConfig)

  useFigmaChainOfferDisplayStore.getState().setThemeMode(figmaThemeMode)
  useSelectedOfferStore.getState().selectOffer(figmaOfferId, 'chainOffer', 'figmaChainOffer')
}

function applyWheelDialog(params: Partial<UrlParams>): void {
  closeAppPopups()

  const theme = params.wt && isWheelThemeId(params.wt) ? params.wt : 'default'
  const rewardStore = useRandomRewardStore.getState()
  const rewardCode = `url-wheel-${theme}`
  const existing = rewardStore.rewards.get(rewardCode)

  if (!existing || existing.status !== 'assigned') {
    rewardStore.assignReward(
      createRandomReward({
        code: rewardCode,
        displayName: 'Mystery Wheel',
        displayTagline: 'Spin to win!',
        prizeTable: PRIZE_TABLE_PRESETS.standard,
        winningItemIndex: getStableUrlWheelWinningIndex(theme, PRIZE_TABLE_PRESETS.standard.items.length),
        theme,
      }),
    )
  }

  rewardStore.openWheel(rewardCode)
}

function applyFlashOfferDialog(params: Partial<UrlParams>): void {
  closeAppPopups()

  const offer = params.fot !== undefined ? resolveFlashOffer(params.fot) : pickRandomFlashOffer()
  if (!offer) return

  useFlashOfferStore.setState({
    status: 'showing',
    offer,
    expiresAt: Date.now() + offer.ttlSeconds * 1000,
    pausedRemainingMs: null,
    lastPurchase: null,
  })
}

function applyDailyRewardDialog(): void {
  closeAppPopups()
  // Opens the brand-resolved daily reward dialog (MegaBonanza renders its
  // bespoke daily-login view through the `daily-bonus-dialog` brand slot).
  useUIStore.getState().openDialog('dailyBonus')
}

function applySequentialSlimQuestlineDialog(): void {
  closeAppPopups()

  const questRegistry = useQuestlineRegistry.getState()
  questRegistry.remove(PRESET_IDS.sequentialSlimQuest)
  questRegistry.create(PRESET_IDS.sequentialSlimQuest, SEQUENTIAL_SLIM_QUEST_CONFIG)
  questRegistry.markInitialized()

  useSelectedOfferStore.getState().selectOffer(PRESET_IDS.sequentialSlimQuest, 'questline', 'sequentialSlimQuest')
}

type DialogApplier = (params: Partial<UrlParams>) => void

const DIALOG_APPLIERS = {
  lottery: applyLotteryDialog,
  figmachainoffer: applyFigmaChainOfferDialog,
  wheel: applyWheelDialog,
  flashoffer: applyFlashOfferDialog,
  dailyreward: applyDailyRewardDialog,
  sequentialslimquest: applySequentialSlimQuestlineDialog,
} satisfies Record<DialogParam, DialogApplier>

/**
 * Applies dialog and app-feature URL parameters to app-domain stores.
 *
 * @param params - Parsed URL parameters.
 */
export function applyDialogParams(params: Partial<UrlParams>) {
  const dialog = params.d
  if (dialog === undefined || !isDialogId(dialog)) {
    return
  }

  DIALOG_APPLIERS[dialog](params)
}
