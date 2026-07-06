import type {
  CurrencyFilter,
  DetailViewType,
  PlacementType,
  ProgressDisplayMode,
  ProgressEvent,
  QuestlineType,
  StartTrigger,
} from './types'

/** Every supported questline type shown by the authoring UI. */
export const QUESTLINE_TYPE_VALUES: readonly QuestlineType[] = [
  'SIMPLE_QUEST',
  'SIMPLE_LIST_WITH_BONUS',
  'SEQUENTIAL_QUEST',
  'SEQUENTIAL_SLIM_QUEST',
]

/** Every ProgressEvent literal - drives quest-form selectors and validators. */
export const PROGRESS_EVENT_VALUES: readonly ProgressEvent[] = [
  'PLAY',
  'WAGER',
  'WIN',
  'EARN_LOYALTY_XP',
  'PURCHASE',
  'PURCHASE_OFFER',
  'PASS_KYC',
  'DAILY_ACTIVITY_STREAK',
  'OPT_INTO_SC_JACKPOT',
  'CONTEST_PARTICIPATION',
  'CONTEST_PRIZE_WON',
  'CONTEST_RANK',
  'SUBSCRIBE_TO_NEWSLETTER',
  'CREDIT_PACK_PURCHASE_SUM',
  'CREDIT_PACK_PURCHASE_COUNT',
  'PURCHASE_COUNT',
]

/** Every StartTrigger literal - drives the questline start-trigger selector. */
export const START_TRIGGER_VALUES: readonly StartTrigger[] = ['ASSIGNED', 'USER_MAKES_ANY_PROGRESS']

/** Every ProgressDisplayMode literal - drives the progress-display selector. */
export const PROGRESS_DISPLAY_MODE_VALUES: readonly ProgressDisplayMode[] = ['PERCENTAGE', 'ABSOLUTE']

/** Every DetailViewType literal - drives the completion-screen type selector. */
export const DETAIL_VIEW_TYPE_VALUES: readonly DetailViewType[] = [
  'FULL_LIST',
  'SIMPLE_QUEST_POPUP',
  'MULTIREWARD_QUEST_POPUP',
  'SIMPLE_LIST_WITH_BONUS',
  'FIGMA_SIMPLE_LIST',
  'LOCKED_SHOW_REWARD',
  'DONT_SHOW_REWARD',
]

/** Every PlacementType literal - drives the placement-type selector. */
export const PLACEMENT_TYPE_VALUES: readonly PlacementType[] = [
  'HOME_ICON',
  'HOME_CENTER_STAGE',
  'IN_GAME_ICON',
  'INBOX_NOTIFICATION',
  'IN_GAME_HEADER_WIDGET',
  'POP_UP',
]

/** Every CurrencyFilter literal - drives the GC/SC quest filter selector. */
export const CURRENCY_FILTER_VALUES: readonly CurrencyFilter[] = ['SC', 'GC']
