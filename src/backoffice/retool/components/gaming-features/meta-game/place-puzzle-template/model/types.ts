/**
 * Place-puzzle (Meta Game) template types — mirror prod proto
 * `placepuzzle.api.v1.CreatePlacePuzzleTemplateRequest` /
 * `UpdatePlacePuzzleTemplateRequest` byte-for-byte. See
 * docs/reports/place-puzzle-schema.md.
 *
 * Java sources of truth:
 *   backend/commons/.../place_puzzle.proto:45-114
 *   monetisation/repos/.../GameFeatures/lib/{Create,Update}MetaGamesTemplate.js
 *
 * Editor-side fields mirror the prod-retool field set in
 * `PuzzleGameConfigContainer.rsx` and the per-level reward modal in
 * `MetaGameLevelRewardsModal.rsx`. UI-only: levels are 1-based for the
 * user (`level: 1..N`); the wire shape uses 0-based `rank`.
 */

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'

/** Action target type discriminator (prod
 *  `PlacePuzzleActionTargetInfo.type`). Prod retool save scripts limit
 *  the set to these four — see CreateMetaGamesTemplate.js:79-91. */
export type ActionTargetType = 'QUESTLINE' | 'CHAIN_OFFER' | 'PURCHASE_OFFER' | 'URL'

/** Polymorphic action target. Only one of the three optional fields is
 *  populated per row, keyed by `type`. */
export interface ActionTarget {
  type: ActionTargetType
  url: string | null
  templateCode: string | null
  offerCode: string | null
}

/** Wire-shape action target emitted by prod Retool save scripts. */
export type SaveActionTarget =
  | { type: 'QUESTLINE'; templateCode: string }
  | { type: 'CHAIN_OFFER'; templateCode: string }
  | { type: 'PURCHASE_OFFER'; offerCode: string }
  | { type: 'URL'; url: string }

/** One puzzle level — UI-side shape. `level` is 1-based for the user,
 *  `rank` is the 0-based wire field (computed at save). `code` is the
 *  prod-retool `level.code` UUID round-tripped on update. */
export interface PuzzleLevel {
  /** Server-assigned UUID. Null on a brand-new level. Round-tripped on
   *  update so prod's `UpdatePlacePuzzleLevelInfo.code` is preserved. */
  code: string | null
  /** 1-based UI level number (rank + 1). */
  level: number
  /** Puzzle grid edge length, 2..6 inclusive (prod cap). */
  size: number
  /** Optional name (prod proto: CreatePlacePuzzleLevelInfo.name). */
  name: string
  titleImage: string
  backgroundImage: string
  puzzleImage: string
  progressIconActive: string
  progressIconClaimed: string
  /** rewardCodes already persisted server-side. Empty for new levels. */
  rewardCodes: string[]
  /** Editor-side draft reward atoms; flattened into `atoms` at save and
   *  spliced back into rewardCodes after Phase A. */
  draftRewards: Reward[]
}

/** Top-level place-puzzle template — UI-side shape. */
export interface PlacePuzzleTemplate {
  templateId: number | null
  templateCode: string | null
  /** Prod load query alias: total_instance_count. Save is blocked when
   *  editing a template with any existing instance. */
  instanceCount: number
  name: string
  active: boolean
  homePageIcon: string
  /** UI: hours, with 2-decimal precision. Wire: ms (computed at save). */
  expiresAfterHours: number
  infoHeaderImage: string
  infoDescription: string
  wonImage: string
  getMorePiecesImage: string
  progressUnitIcon: string
  progressUnitName: string
  /** Optional shared background URL — applies when `useCommonBackground`
   *  is checked, in which case per-level backgroundImage falls back. */
  useCommonBackground: boolean
  commonBackgroundImage: string
  levels: PuzzleLevel[]
  actionTargets: ActionTarget[]
}

/** Wire-shape per-level info sent in the save payload (mirrors prod
 *  CreatePlacePuzzleLevelInfo / UpdatePlacePuzzleLevelInfo). */
export interface SaveLevel {
  /** Present only on update. */
  code?: string
  rank: number
  name: string
  titleImage: string
  backgroundImage: string | null
  puzzleImage: string
  progressIconActive: string
  progressIconClaimed: string
  puzzleSize: number
  rewardCodes: string[]
}

/** Wire-shape envelope passed to placePuzzleTemplatesSave (mirrors prod
 *  CreatePlacePuzzleTemplateRequest / UpdatePlacePuzzleTemplateRequest). */
export interface SavePlacePuzzleTemplate {
  templateCode?: string
  name: string
  active: boolean
  homePageIcon: string
  expirationDurationMs: number
  infoHeaderImage: string
  infoDescription: string
  wonImage: string
  getMorePiecesImage: string
  progressUnitIcon: string
  progressUnitName: string
  commonBackgroundImage?: string
  levels: SaveLevel[]
  actionTargets: SaveActionTarget[]
}

/** Defaults — used when entering "new" mode. */
export const EMPTY_LEVEL: PuzzleLevel = {
  code: null,
  level: 1,
  size: 2,
  name: '',
  titleImage: '',
  backgroundImage: '',
  puzzleImage: '',
  progressIconActive: '',
  progressIconClaimed: '',
  rewardCodes: [],
  draftRewards: [],
}

/** Default "new template" shape used by `useEditableEntity` when no template
 *  is loaded. Mirrors prod retool's PlacePuzzleTemplate add-form initial
 *  state (retool/.../GameFeatures/PlacePuzzleTemplatesContainer initial
 *  values). */
export const EMPTY_TEMPLATE: PlacePuzzleTemplate = {
  templateId: null,
  templateCode: null,
  instanceCount: 0,
  name: '',
  active: false,
  homePageIcon: '',
  expiresAfterHours: 72,
  infoHeaderImage: '',
  infoDescription: '',
  wonImage: '',
  getMorePiecesImage: '',
  progressUnitIcon: '',
  progressUnitName: 'Puzzle Piece',
  useCommonBackground: false,
  commonBackgroundImage: '',
  levels: [{ ...EMPTY_LEVEL }],
  actionTargets: [],
}

/** Closed set of action-target discriminators in prod fallback priority order. */
export { ACTION_TARGET_TYPES } from './actionTargets'
export { coerceLoadedTemplate } from './coerce'
