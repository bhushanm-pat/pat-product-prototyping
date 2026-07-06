import { isGamingFeatureView } from '@/backoffice/config/gamingNavigation'
import { isAccountMainTab, isGeneralInfoSubTab, isIntegrationsSubTab } from '@/backoffice/config/accountNavigation'
import { isBOCategory } from '@/backoffice/config/boCategories'
import { isPaymentFeatureView } from '@/backoffice/config/paymentNavigation'
import { INITIAL_DIALOGS_STATE } from '@/app/stores/core/useUIStore'
import type { DialogsSnapshot, Scenario } from '@/demo-ui/types/scenario'
import { isBrandId, isLeftPanelTab, isRightPanelTab } from '@/utils/urlParams'

import { isValidAnimationParametersSnapshot } from './scenarioAnimationParameters'
import { isValidChainOffersSnapshot } from './scenarioChainOffers'
import { isValidCollectiblesSnapshot } from './scenarioCollectibles'
import { isValidFreeRewardPreviewSnapshot } from './scenarioFreeRewardPreview'
import { isValidLoyaltySnapshot } from './scenarioLoyalty'
import { isValidLotterySnapshot } from './scenarioLottery'
import { isValidQuestlinesSnapshot } from './scenarioQuestlines'
import { isValidRandomRewardsSnapshot } from './scenarioRandomRewards'
import {
  isNonBlankString,
  isNonNegativeFiniteNumber,
  isNonNegativeSafeInteger,
  isPositiveSafeInteger,
  isRecord,
} from './scenarioSnapshotGuards'
import { isValidTournamentSnapshot } from './scenarioTournaments'

export const DEFAULT_DIALOGS_SNAPSHOT = { ...INITIAL_DIALOGS_STATE } satisfies DialogsSnapshot

export type DialogSnapshotKey = keyof DialogsSnapshot

export const DIALOG_SNAPSHOT_KEYS = Object.keys(DEFAULT_DIALOGS_SNAPSHOT) as DialogSnapshotKey[]
const QUEST_STATE_VALUES = new Set(['locked', 'active', 'unclaimed', 'completed'])
const HEADER_STATE_VALUES = new Set(['active', 'success', 'fail'])
const REWARDS_STATE_VALUES = new Set(['active', 'fail', 'claimed', 'unclaimed'])
const BUTTON_STATE_VALUES = new Set(['default', 'disabled', 'hover', 'active', 'claimed'])
const ACTIVE_MODE_VALUES = new Set(['fe', 'bo'])
const THEME_VALUES = new Set(['dark', 'light'])
const ACCENT_VALUES = new Set(['cyan', 'green', 'magenta', 'orange', 'blue', 'violet', 'red'])
const VIEWPORT_MODE_VALUES = new Set(['device', 'fixedWidth', 'desktopPreview'])
const OPTIONAL_FEATURE_SNAPSHOT_VALIDATORS = [
  ['freeRewardPreview', isValidFreeRewardPreviewSnapshot],
  ['chainOffers', isValidChainOffersSnapshot],
  ['randomRewards', isValidRandomRewardsSnapshot],
  ['lottery', isValidLotterySnapshot],
  ['questlines', isValidQuestlinesSnapshot],
  ['collectibles', isValidCollectiblesSnapshot],
  ['loyalty', isValidLoyaltySnapshot],
  ['tournaments', isValidTournamentSnapshot],
] as const satisfies ReadonlyArray<readonly [string, (snapshot: unknown) => boolean]>

const LEGACY_DIALOG_SNAPSHOT_KEYS = [
  'chainOffer',
  'questline',
  'simpleQuest',
  'figmaQuest',
  'loyalty',
] as const satisfies ReadonlyArray<keyof DialogsSnapshot>

function isValidWalletSnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const wallet = obj
  return isNonNegativeFiniteNumber(wallet.gc) && isNonNegativeFiniteNumber(wallet.sc)
}

function isValidDialogsSnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const dialogs = obj

  for (const key of LEGACY_DIALOG_SNAPSHOT_KEYS) {
    if (typeof dialogs[key] !== 'boolean') return false
  }

  return DIALOG_SNAPSHOT_KEYS.every((key) => dialogs[key] === undefined || typeof dialogs[key] === 'boolean')
}

function isValidUISnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const ui = obj

  if (!isValidDialogsSnapshot(ui.dialogs)) return false

  if (!isRecord(ui.sidebar)) return false
  const sidebar = ui.sidebar
  if (typeof sidebar.isOpen !== 'boolean') return false

  if (!isRecord(ui.animation)) return false
  const animation = ui.animation
  if (typeof animation.selectedType !== 'string') return false
  if (!isNonNegativeSafeInteger(animation.replayTrigger)) return false

  return true
}

function isValidQuestlineSnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const questline = obj
  const questStates = questline.questStates

  return (
    isRecord(questStates) &&
    Object.values(questStates).every(
      (questState) => typeof questState === 'string' && QUEST_STATE_VALUES.has(questState),
    ) &&
    typeof questline.headerState === 'string' &&
    HEADER_STATE_VALUES.has(questline.headerState) &&
    typeof questline.rewardsState === 'string' &&
    REWARDS_STATE_VALUES.has(questline.rewardsState) &&
    typeof questline.buttonState === 'string' &&
    BUTTON_STATE_VALUES.has(questline.buttonState) &&
    typeof questline.isAnimating === 'boolean'
  )
}

function isValidHarnessLayout(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const layout = obj

  return (
    typeof layout.activeMode === 'string' &&
    ACTIVE_MODE_VALUES.has(layout.activeMode) &&
    isBOCategory(layout.boCategory) &&
    isLeftPanelTab(layout.leftPanelTab) &&
    isRightPanelTab(layout.rightPanelTab) &&
    typeof layout.showLeftPanel === 'boolean' &&
    typeof layout.showRightPanel === 'boolean' &&
    typeof layout.theme === 'string' &&
    THEME_VALUES.has(layout.theme) &&
    typeof layout.accent === 'string' &&
    ACCENT_VALUES.has(layout.accent)
  )
}

function isValidHarnessBackoffice(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const backoffice = obj

  if (typeof backoffice.activeView !== 'string' || !isGamingFeatureView(backoffice.activeView)) return false

  return (
    isOptionalBackofficeString(backoffice.accountTab, isAccountMainTab) &&
    isOptionalBackofficeString(backoffice.generalInfoSubTab, isGeneralInfoSubTab) &&
    isOptionalBackofficeString(backoffice.integrationsSubTab, isIntegrationsSubTab) &&
    isOptionalBackofficeString(backoffice.paymentView, isPaymentFeatureView)
  )
}

function isOptionalBackofficeString(value: unknown, isValid: (candidate: string) => boolean): boolean {
  return value === undefined || (typeof value === 'string' && isValid(value))
}

function isValidHarnessViewport(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const viewport = obj
  const selectedFixedWidthIsValid =
    viewport.selectedFixedWidth === null || isPositiveSafeInteger(viewport.selectedFixedWidth)

  if (typeof viewport.mode !== 'string' || !VIEWPORT_MODE_VALUES.has(viewport.mode)) return false
  if (!isNonBlankString(viewport.selectedDeviceId)) return false
  if (!selectedFixedWidthIsValid) return false

  return viewport.mode !== 'fixedWidth' || isPositiveSafeInteger(viewport.selectedFixedWidth)
}

function isValidHarnessSnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const harness = obj

  if (!isBrandId(harness.brand)) return false
  if (harness.routePathname !== undefined && !isValidRoutePathname(harness.routePathname)) return false
  if (!isValidHarnessLayout(harness.layout)) return false
  if (harness.viewport !== undefined && !isValidHarnessViewport(harness.viewport)) return false

  return isValidHarnessBackoffice(harness.backoffice)
}

function isValidRoutePathname(value: unknown): boolean {
  return typeof value === 'string' && value.startsWith('/')
}

function isValidStoreSnapshot(obj: unknown): boolean {
  if (!isRecord(obj)) return false
  const snapshot = obj

  if (typeof snapshot.schemaVersion !== 'number') return false
  if (!isValidWalletSnapshot(snapshot.wallet)) return false
  if (!isValidUISnapshot(snapshot.ui)) return false
  if (!isValidQuestlineSnapshot(snapshot.questline)) return false
  if (snapshot.harness !== undefined && !isValidHarnessSnapshot(snapshot.harness)) return false
  if (!isValidOptionalFeatureSnapshots(snapshot)) return false

  return isValidAnimationParametersSnapshot(snapshot.animationParameters)
}

function isValidOptionalFeatureSnapshots(snapshot: Record<string, unknown>): boolean {
  return OPTIONAL_FEATURE_SNAPSHOT_VALIDATORS.every(([key, isValid]) => {
    const value = snapshot[key]
    return value === undefined || isValid(value)
  })
}

/** Returns true when an imported value matches the persisted scenario contract. */
export function isValidScenario(obj: unknown): obj is Scenario {
  if (!isRecord(obj)) return false
  const scenario = obj

  if (!isNonBlankString(scenario.id)) return false
  if (!isNonBlankString(scenario.name)) return false
  if (typeof scenario.createdAt !== 'number') return false
  if (typeof scenario.updatedAt !== 'number') return false

  return isValidStoreSnapshot(scenario.snapshot)
}
