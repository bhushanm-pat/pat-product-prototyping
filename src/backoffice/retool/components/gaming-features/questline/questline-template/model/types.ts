// Questline template DTO — mirrors prod CreateOrUpdateQuestlineTemplateAdminRequest
// + QuestlineTemplateAdminDto byte-for-byte. See docs/reports/questline-template-schema.md.
//
// Java sources of truth:
//   backend/engagement-crm-service/quest/admin/server-api/src/main/java/admin/models/quest/
//     create/CreateOrUpdateQuestlineTemplateAdminRequest.java
//     create/QuestAdminDto.java
//     create/MilestoneAdminDto.java
//     create/PlacementsAdminDto.java
//     DetailViewAdminDto.java
//     QuestImagesDto.java + FigmaImagesDto (HeaderImages/RewardsImages)
//
// NOTE on numeric fields: prod uses BigDecimal for monetary fields
// (minAmount, minWager, minEntryFee) — preserved as `string` end-to-end so
// trailing zeros round-trip identically (matches the reward-bundle CLAUDE.md
// rule). Counts/durations stay `number`.

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'

export type { Reward }

// ── Enumerations (exact prod values) ──────────────────────────────────────

/** Top-level questline type discriminator (QuestlineType.java). */
export type QuestlineType =
  | 'SIMPLE_QUEST'
  | 'MULTIREWARD_QUEST'
  | 'MULTIPLE_QUESTS'
  | 'SIMPLE_LIST_WITH_BONUS'
  | 'SEQUENTIAL_QUEST'
  | 'SEQUENTIAL_SLIM_QUEST'

/** Progress-event discriminator on Quest (ProgressEvent.java). */
export type ProgressEvent =
  | 'PLAY'
  | 'WAGER'
  | 'WIN'
  | 'EARN_LOYALTY_XP'
  | 'PURCHASE'
  | 'PURCHASE_OFFER'
  | 'PASS_KYC'
  | 'DAILY_ACTIVITY_STREAK'
  | 'OPT_INTO_SC_JACKPOT'
  | 'CONTEST_PARTICIPATION'
  | 'CONTEST_PRIZE_WON'
  | 'CONTEST_RANK'
  | 'SUBSCRIBE_TO_NEWSLETTER'
  | 'CREDIT_PACK_PURCHASE_SUM'
  | 'CREDIT_PACK_PURCHASE_COUNT'
  | 'PURCHASE_COUNT'

/** Action-target type discriminator (ActionTargetType.java). */
export type ActionTargetType = 'URL' | 'QUESTLINE' | 'CHAIN_OFFER' | 'PURCHASE_OFFER' | 'GAME'

/** Trigger event that starts a questline (StartTriggerType.java). */
export type StartTrigger = 'ASSIGNED' | 'USER_MAKES_ANY_PROGRESS'

/** Rendering mode for the progress widget (ProgressDisplayMode.java). */
export type ProgressDisplayMode = 'PERCENTAGE' | 'ABSOLUTE'

/** Detail-view type discriminator carried by legacy admin DTOs. */
export type DetailViewType =
  | 'FULL_LIST'
  | 'SIMPLE_QUEST_POPUP'
  | 'MULTIREWARD_QUEST_POPUP'
  | 'SIMPLE_LIST_WITH_BONUS'
  | 'FIGMA_SIMPLE_LIST'
  | 'LOCKED_SHOW_REWARD'
  | 'DONT_SHOW_REWARD'

/** SC vs GC currency filter on a quest contribution (CurrencyFilter.java). */
export type CurrencyFilter = 'SC' | 'GC'

/** Placement physical surface (PlacementAdminType.java). */
export type PlacementType =
  'HOME_ICON' | 'HOME_CENTER_STAGE' | 'INBOX_NOTIFICATION' | 'IN_GAME_ICON' | 'IN_GAME_HEADER_WIDGET' | 'POP_UP'

// ── Action targets (polymorphic; matches prod @JsonSubTypes) ──────────────

/** URL action target — opens a URL on quest CTA. */
export interface UrlActionTarget {
  type: 'URL'
  url: string
}
/** Questline action target — links to another questline by templateCode. */
export interface QuestlineLinkActionTarget {
  type: 'QUESTLINE'
  templateCode: string
}
/** Chain-offer action target. */
export interface ChainOfferActionTarget {
  type: 'CHAIN_OFFER'
  templateCode: string
}
/** Purchase-offer action target. */
export interface PurchaseOfferActionTarget {
  type: 'PURCHASE_OFFER'
  offerCode: string
}
/** Game action target — narrows the playable surface for the CTA. */
export interface GameActionTarget {
  type: 'GAME'
  gameCodes: string[]
  supplierCodes: string[]
  gameTypes: string[]
}

/** Polymorphic action target (mirrors prod ActionTarget @JsonSubTypes). */
export type ActionTarget =
  UrlActionTarget | QuestlineLinkActionTarget | ChainOfferActionTarget | PurchaseOfferActionTarget | GameActionTarget

// ── Country purchase thresholds ──────────────────────────────────────────

/** Per-currency purchase threshold (CountryPurchaseThresholdInfo). */
export interface CountryPurchaseThreshold {
  currency: string
  minAmount: string
}

// ── Figma images DTO ──────────────────────────────────────────────────────

/** Header image triplet for FIGMA_SIMPLE_LIST (HeaderImagesDto). */
export interface FigmaHeaderImages {
  active: string | null
  success: string | null
  fail: string | null
}
/** Rewards image quartet for FIGMA_SIMPLE_LIST (RewardsImagesDto). */
export interface FigmaRewardsImages {
  active: string | null
  fail: string | null
  claimed: string | null
  unclaimed: string | null
}
/** Per-quest figma image set (QuestImagesDto). */
export interface FigmaQuestImages {
  questKey: string
  locked: string | null
  active: string | null
  unclaimed: string | null
  completed: string | null
}
/** FigmaImagesDto — only meaningful when detailView.type === 'FIGMA_SIMPLE_LIST'. */
export interface FigmaImages {
  backgroundImage: string | null
  headerImages: FigmaHeaderImages
  rewardsImages: FigmaRewardsImages
  questImages: FigmaQuestImages[]
}

/** Prod transformer emits `{}` for figmaImages on non-FIGMA detail views. */
export type EmptyObject = Record<string, never>

// ── DetailView DTO ────────────────────────────────────────────────────────

/** Detail-view block — controls how the questline renders client-side.
 *  All image fields belong here (NOT on QuestlineTemplate top level). */
export interface DetailView {
  type: DetailViewType
  theme: string | null
  listHeaderImageUrl: string
  listHeaderImageUrlUserLost: string | null
  completedHeaderUrl: string | null
  linkBackToSelectedQuestlineTemplateCode: string | null
  figmaJsonConfig: string | null
  figmaImages: FigmaImages | null
}

// ── Placement, Quest, Milestone DTOs ──────────────────────────────────────

/** Placement entry (PlacementsAdminDto). Theme choices come from the catalog. */
export interface PlacementConfig {
  id: number | null
  placementTemplateId: number
  type: PlacementType
  theme: string
  url1: string | null
  url2: string | null
}

/** Quest entry (QuestAdminDto — flattened header + first contribution). */
export interface Quest {
  id: number | null
  /** UI-only source id for prototype translation keys (`quest[raw_id]`). */
  translationKey: string | null
  name: string
  displayName: string
  displayDescription: string | null
  progressEvent: ProgressEvent
  unitsToCompletion: number
  currencyFilter: CurrencyFilter | null
  minWager: string | null
  suppliers: string[]
  gameCodes: string[]
  gameTypes: string[]
  ranking: number
  actionUrl: string | null
  rewardIconUrl: string | null
  rewardCodes: string[]
  randomRewardCodes: string[]
  xpVariantCode: string | null
  minAmount: string | null
  purchaseCurrency: string | null
  purchaseOfferTemplateCode: string | null
  countryPurchaseThresholds: CountryPurchaseThreshold[]
  minEntryFee: string | null
  maxRank: number | null
  actionTargets: ActionTarget[]
  /** UI-only: embedded reward atoms the editor stages locally. The save
   *  handler converts these into rewardCodes via the two-phase reward-atom
   *  save before writing the questline payload. NEVER serialized to the
   *  questline-save RPC. */
  draftRewards: Reward[]
}

/** Milestone (MilestoneAdminDto). */
export interface Milestone {
  id: number | null
  progressRequiredPercentage: number
  rewardIconUrl: string
  rewardCodes: string[]
  randomRewardCodes: string[]
  /** UI-only — same role as Quest.draftRewards. */
  draftRewards: Reward[]
}

/** Editable top-level questline template (QuestlineTemplateAdminDto +
 *  CreateOrUpdateQuestlineTemplateAdminRequest fields combined). `version`
 *  is the optimistic-lock counter — prod stores it as INTEGER (audit G-DB-09). */
export interface QuestlineTemplate {
  templateId: number | null
  templateCode: string | null
  name: string
  displayName: string
  displayDescription: string | null
  displayDescriptionShort: string | null
  displayTagline: string | null
  displayNameShort: string
  active: boolean
  test: boolean
  timeLimited: boolean
  availableFrom: string | null
  availableTo: string | null
  minutesToStart: number | null
  minutesToComplete: number | null
  minutesToClaimRewards: number | null
  questlineType: QuestlineType
  startTrigger: StartTrigger
  progressDisplayMode: ProgressDisplayMode
  optInRequired: boolean
  termUrl: string | null
  initialUnlockedCount: number | null
  tags: string[]
  version: number
  detailView: DetailView
  placements: PlacementConfig[]
  quests: Quest[]
  milestones: Milestone[]
}

/** Per-quest save shape. Mirrors prod QLTemplateFormsTransformer output: only
 *  fields applicable to the quest's `progressEvent` are present, `rewardCodes`/
 *  `randomRewardCodes` are absent when `detailView.type === FIGMA_SIMPLE_LIST`,
 *  and empty-string URLs are omitted. */
export interface SaveQuest {
  id?: number
  name: string
  displayName: string
  displayDescription?: string
  progressEvent: ProgressEvent
  ranking: number
  actionUrl?: string
  rewardIconUrl?: string
  rewardCodes?: string[]
  randomRewardCodes?: string[]
  actionTargets: ActionTarget[]
  unitsToCompletion?: number
  currencyFilter?: CurrencyFilter | null
  xpVariantCode?: string
  purchaseCurrency?: string
  purchaseOfferTemplateCode?: string
  countryPurchaseThresholds?: CountryPurchaseThreshold[]
  minAmount?: string
  minWager?: string
  minEntryFee?: string
  maxRank?: number
  gameCodes?: string[]
  suppliers?: string[]
  gameTypes?: string[]
}

/** Per-milestone save shape. */
export interface SaveMilestone {
  id?: number
  progressRequiredPercentage: number
  rewardIconUrl?: string
  rewardCodes: string[]
  randomRewardCodes: string[]
}

/** Detail-view save shape. Non-FIGMA views carry `figmaImages: {}`. */
export interface SaveDetailView extends Omit<DetailView, 'figmaImages'> {
  figmaImages: FigmaImages | EmptyObject
}

/** Placement save shape. Prod create payload omits IDs/blank optional fields. */
export interface SavePlacementConfig extends Omit<PlacementConfig, 'id' | 'url1' | 'url2'> {
  id?: number
  url1?: string
  url2?: string
}

/** Wire-shape questline sent to `questline.save_questline_template`. Differs
 *  from the editor's `QuestlineTemplate` in that:
 *   - create payloads omit `templateId`/`templateCode`;
 *   - branch-only fields are omitted instead of nulled;
 *   - `quests`/`milestones` are the wire projections (omit semantics per prod);
 *   - `version` is dropped — prod's CreateOrUpdateQuestlineTemplateAdminRequest
 *     does not carry the optimistic-lock counter; the demo's column is bumped
 *     server-side and the React side never reads it. */
export interface SaveQuestlineTemplate extends Omit<
  QuestlineTemplate,
  | 'templateId'
  | 'templateCode'
  | 'availableFrom'
  | 'availableTo'
  | 'termUrl'
  | 'initialUnlockedCount'
  | 'optInRequired'
  | 'detailView'
  | 'placements'
  | 'quests'
  | 'milestones'
  | 'version'
> {
  templateId?: number
  templateCode?: string
  availableFrom?: string | null
  availableTo?: string | null
  termUrl?: string
  initialUnlockedCount?: number | null
  optInRequired?: boolean
  detailView: SaveDetailView
  placements: SavePlacementConfig[]
  quests: SaveQuest[]
  milestones: SaveMilestone[]
}

/** Save-payload envelope (CreateOrUpdateQuestlineTemplateAdminWrapper). */
export interface SaveQuestlineTemplatePayload {
  questlineTemplate: SaveQuestlineTemplate
}

// ── Defaults and enum values ─────────────────────────────────────────────

export {
  EMPTY_DETAIL_VIEW,
  EMPTY_FIGMA_IMAGES,
  EMPTY_MILESTONE,
  EMPTY_PLACEMENT,
  EMPTY_QUEST,
  EMPTY_TEMPLATE,
} from './defaults'

export {
  CURRENCY_FILTER_VALUES,
  DETAIL_VIEW_TYPE_VALUES,
  PLACEMENT_TYPE_VALUES,
  PROGRESS_DISPLAY_MODE_VALUES,
  PROGRESS_EVENT_VALUES,
  QUESTLINE_TYPE_VALUES,
  START_TRIGGER_VALUES,
} from './enumValues'

// ── Re-export coercers from the dedicated coerce module ─────────────────

export {
  coerceActionTarget,
  coerceDetailView,
  coerceFigmaImages,
  coerceLoadedTemplate,
  coerceMilestone,
  coercePlacement,
  coerceQuest,
  coerceQuestImages,
} from './coerce'
