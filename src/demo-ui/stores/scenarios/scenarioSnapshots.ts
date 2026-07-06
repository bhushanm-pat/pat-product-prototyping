import { useAnimationParametersStore } from '@/app/stores/core/useAnimationParametersStore'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useQuestlineStore } from '@/app/stores/features/useQuestlineStore'
import { SCENARIO_SCHEMA_VERSION, type StoreSnapshot } from '@/demo-ui/types/scenario'

import { normalizeAnimationParametersSnapshot, normalizeAnimationType } from './scenarioAnimationParameters'
import {
  extractChainOffersSnapshot,
  normalizeChainOffersSnapshot,
  restoreChainOffersSnapshot,
} from './scenarioChainOffers'
import {
  extractCollectiblesSnapshot,
  normalizeCollectiblesSnapshot,
  restoreCollectiblesSnapshot,
} from './scenarioCollectibles'
import {
  extractFreeRewardPreviewSnapshot,
  normalizeFreeRewardPreviewSnapshot,
  restoreFreeRewardPreviewSnapshot,
} from './scenarioFreeRewardPreview'
import { extractLoyaltySnapshot, normalizeLoyaltySnapshot, restoreLoyaltySnapshot } from './scenarioLoyalty'
import { extractLotterySnapshot, normalizeLotterySnapshot, restoreLotterySnapshot } from './scenarioLottery'
import { extractQuestlinesSnapshot, normalizeQuestlinesSnapshot, restoreQuestlinesSnapshot } from './scenarioQuestlines'
import {
  extractRandomRewardsSnapshot,
  normalizeRandomRewardsSnapshot,
  restoreRandomRewardsSnapshot,
} from './scenarioRandomRewards'
import {
  extractTournamentSnapshot,
  normalizeTournamentSnapshot,
  restoreTournamentSnapshot,
} from './scenarioTournaments'
import { isNonNegativeFiniteNumber, isNonNegativeSafeInteger } from './scenarioSnapshotGuards'
import { extractHarnessSnapshot, normalizeHarnessSnapshot, restoreHarnessSnapshot } from './scenarioHarnessSnapshot'
import { DEFAULT_DIALOGS_SNAPSHOT, DIALOG_SNAPSHOT_KEYS } from './scenarioValidation'

const QUEST_STATE_VALUES = ['locked', 'active', 'unclaimed', 'completed'] as const
const HEADER_STATE_VALUES = ['active', 'success', 'fail'] as const
const REWARDS_STATE_VALUES = ['active', 'fail', 'claimed', 'unclaimed'] as const
const BUTTON_STATE_VALUES = ['default', 'disabled', 'hover', 'active', 'claimed'] as const

function normalizeAnimationState(animation: StoreSnapshot['ui']['animation']): StoreSnapshot['ui']['animation'] {
  return {
    selectedType: normalizeAnimationType(animation.selectedType),
    replayTrigger: isNonNegativeSafeInteger(animation.replayTrigger) ? animation.replayTrigger : 0,
  }
}

function normalizeSidebarState(sidebar: StoreSnapshot['ui']['sidebar']): StoreSnapshot['ui']['sidebar'] {
  const isOpen: unknown = sidebar.isOpen
  return { isOpen: isOpen === true }
}

function normalizeWalletBalance(value: number): number {
  return isNonNegativeFiniteNumber(value) ? value : 0
}

function normalizeEnumValue<T extends string>(value: T, values: readonly T[], fallback: T): T {
  return values.includes(value) ? value : fallback
}

function normalizeDialogsSnapshot(dialogs: StoreSnapshot['ui']['dialogs']): StoreSnapshot['ui']['dialogs'] {
  const normalized: StoreSnapshot['ui']['dialogs'] = { ...DEFAULT_DIALOGS_SNAPSHOT }
  const dialogRecord = dialogs as Partial<Record<keyof typeof DEFAULT_DIALOGS_SNAPSHOT, unknown>>
  for (const key of DIALOG_SNAPSHOT_KEYS) {
    const value = dialogRecord[key]
    if (typeof value === 'boolean') normalized[key] = value
  }

  return normalized
}

function normalizeQuestlineSnapshot(questline: StoreSnapshot['questline']): StoreSnapshot['questline'] {
  const questStates: StoreSnapshot['questline']['questStates'] = {}
  for (const [questKey, questState] of Object.entries(questline.questStates)) {
    questStates[questKey] = normalizeEnumValue(questState, QUEST_STATE_VALUES, 'locked')
  }
  const isAnimating: unknown = questline.isAnimating

  return {
    questStates,
    headerState: normalizeEnumValue(questline.headerState, HEADER_STATE_VALUES, 'active'),
    rewardsState: normalizeEnumValue(questline.rewardsState, REWARDS_STATE_VALUES, 'active'),
    buttonState: normalizeEnumValue(questline.buttonState, BUTTON_STATE_VALUES, 'default'),
    isAnimating: isAnimating === true,
  }
}

/** Normalizes a snapshot to the current scenario contract before saving, exporting, or restoring. */
export function normalizeStoreSnapshot(snapshot: StoreSnapshot): StoreSnapshot {
  const normalized: StoreSnapshot = {
    schemaVersion: SCENARIO_SCHEMA_VERSION,
    wallet: {
      gc: normalizeWalletBalance(snapshot.wallet.gc),
      sc: normalizeWalletBalance(snapshot.wallet.sc),
    },
    ui: {
      dialogs: normalizeDialogsSnapshot(snapshot.ui.dialogs),
      sidebar: normalizeSidebarState(snapshot.ui.sidebar),
      animation: normalizeAnimationState(snapshot.ui.animation),
    },
    questline: normalizeQuestlineSnapshot(snapshot.questline),
    animationParameters: normalizeAnimationParametersSnapshot(snapshot.animationParameters),
  }

  const harness = normalizeHarnessSnapshot(snapshot.harness)
  if (harness !== undefined) {
    normalized.harness = harness
  }
  const freeRewardPreview = normalizeFreeRewardPreviewSnapshot(snapshot.freeRewardPreview)
  if (freeRewardPreview !== undefined) {
    normalized.freeRewardPreview = freeRewardPreview
  }
  const tournaments = normalizeTournamentSnapshot(snapshot.tournaments)
  if (tournaments !== undefined) {
    normalized.tournaments = tournaments
  }
  const chainOffers = normalizeChainOffersSnapshot(snapshot.chainOffers)
  if (chainOffers !== undefined) {
    normalized.chainOffers = chainOffers
  }
  const randomRewards = normalizeRandomRewardsSnapshot(snapshot.randomRewards)
  if (randomRewards !== undefined) {
    normalized.randomRewards = randomRewards
  }
  const lottery = normalizeLotterySnapshot(snapshot.lottery)
  if (lottery !== undefined) {
    normalized.lottery = lottery
  }
  const questlines = normalizeQuestlinesSnapshot(snapshot.questlines)
  if (questlines !== undefined) {
    normalized.questlines = questlines
  }
  const collectibles = normalizeCollectiblesSnapshot(snapshot.collectibles)
  if (collectibles !== undefined) {
    normalized.collectibles = collectibles
  }
  const loyalty = normalizeLoyaltySnapshot(snapshot.loyalty)
  if (loyalty !== undefined) {
    normalized.loyalty = loyalty
  }

  return normalized
}

/** Extracts current app and demo harness state into a scenario snapshot. */
export function extractCurrentSnapshot(): StoreSnapshot {
  const walletState = useWalletStore.getState()
  const uiState = useUIStore.getState()
  const questlineState = useQuestlineStore.getState()
  const animationParamsState = useAnimationParametersStore.getState()

  return normalizeStoreSnapshot({
    schemaVersion: SCENARIO_SCHEMA_VERSION,
    wallet: {
      gc: walletState.gc,
      sc: walletState.sc,
    },
    ui: {
      dialogs: { ...uiState.dialogs },
      sidebar: { isOpen: uiState.sidebar.isOpen },
      animation: {
        selectedType: uiState.animation.selectedType,
        replayTrigger: uiState.animation.replayTrigger,
      },
    },
    questline: {
      questStates: { ...questlineState.questStates },
      headerState: questlineState.headerState,
      rewardsState: questlineState.rewardsState,
      buttonState: questlineState.buttonState,
      isAnimating: questlineState.isAnimating,
    },
    freeRewardPreview: extractFreeRewardPreviewSnapshot(),
    tournaments: extractTournamentSnapshot(),
    chainOffers: extractChainOffersSnapshot(),
    randomRewards: extractRandomRewardsSnapshot(),
    lottery: extractLotterySnapshot(),
    questlines: extractQuestlinesSnapshot(),
    collectibles: extractCollectiblesSnapshot(),
    loyalty: extractLoyaltySnapshot(),
    animationParameters: structuredClone(animationParamsState.parametersMap),
    harness: extractHarnessSnapshot(),
  })
}

/** Restores a scenario snapshot to the app stores. */
export function restoreSnapshot(snapshot: StoreSnapshot): void {
  const normalizedSnapshot = normalizeStoreSnapshot(snapshot)
  const uiStore = useUIStore.getState()
  DIALOG_SNAPSHOT_KEYS.forEach((key) => {
    uiStore.closeDialog(key)
  })

  const walletStore = useWalletStore.getState()
  walletStore.setGC(normalizedSnapshot.wallet.gc)
  walletStore.setSC(normalizedSnapshot.wallet.sc)

  useUIStore.setState({
    dialogs: normalizedSnapshot.ui.dialogs,
    sidebar: normalizedSnapshot.ui.sidebar,
    animation: normalizedSnapshot.ui.animation,
  })

  useQuestlineStore.setState(normalizedSnapshot.questline)

  useAnimationParametersStore.getState().setAllParameters(normalizedSnapshot.animationParameters)
  if (normalizedSnapshot.freeRewardPreview !== undefined) {
    restoreFreeRewardPreviewSnapshot(normalizedSnapshot.freeRewardPreview)
  }
  if (normalizedSnapshot.tournaments !== undefined) {
    restoreTournamentSnapshot(normalizedSnapshot.tournaments)
  }
  if (normalizedSnapshot.chainOffers !== undefined) {
    restoreChainOffersSnapshot(normalizedSnapshot.chainOffers)
  }
  if (normalizedSnapshot.randomRewards !== undefined) {
    restoreRandomRewardsSnapshot(normalizedSnapshot.randomRewards)
  }
  if (normalizedSnapshot.lottery !== undefined) {
    restoreLotterySnapshot(normalizedSnapshot.lottery)
  }
  if (normalizedSnapshot.questlines !== undefined) {
    restoreQuestlinesSnapshot(normalizedSnapshot.questlines)
  }
  if (normalizedSnapshot.collectibles !== undefined) {
    restoreCollectiblesSnapshot(normalizedSnapshot.collectibles)
  }
  if (normalizedSnapshot.loyalty !== undefined) {
    restoreLoyaltySnapshot(normalizedSnapshot.loyalty)
  }

  if (normalizedSnapshot.harness !== undefined) {
    restoreHarnessSnapshot(normalizedSnapshot.harness)
  }
}
