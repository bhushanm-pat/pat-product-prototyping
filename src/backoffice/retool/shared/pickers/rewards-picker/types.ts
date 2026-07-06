// Shared reward domain types — used by RewardPicker and every feature that
// embeds it. Mirrors prod admin-DTO byte-for-byte: see docs/reports/reward-schema.md
// and the CLAUDE.md "Core approach" guidance.
//
// NOTE: per-reward `name` is NOT rendered by the picker (prod doesn't render it
// either — see monetisation/.../RewardItemsModuleShin/lib/OutputDataTransformer.js
// which never reads or writes `name`). The field still travels through the DTO
// to preserve backend audit/display semantics, so we model it as `string | null`.

import { bool, defineDto, requiredString } from '@/backoffice/retool/shared/dto'
import {
  asRecord,
  readBoolean,
  readNullableNumber as asNullableNumber,
  readNumber,
  readString,
  readStringOrNumber,
} from '@/backoffice/retool/shared/retool'
import type { SharedAvatarFrameId } from '@/shared/gamification/achievements'
import type { PackType } from '@/shared/gamification/cardCollections'
import { coerceAvatarFrameId, coerceAvatarRewardId, coerceCardPackRewardType } from './rewardDefaults'

export {
  AVATAR_FRAME_REWARD_OPTIONS,
  AVATAR_REWARD_OPTIONS,
  CARD_PACK_REWARD_OPTIONS,
  blankFallback,
  blankReward,
} from './rewardDefaults'
//
// Amounts (gcAmount, scAmount, xpAmount, betValue) are strings because prod
// BigDecimal serialises with trailing zeros ("1000.000"). The editor preserves
// the exact formatting on round-trip — coerce only at the validation boundary.

/** Every reward type the demo knows about. The five "passthrough"
 *  members at the end (`gc_sc_coin_bundle`, `card_reward`, `game_credit`,
 *  `usd`, `bonus_deposit`) are present in the prod admin DTO `Reward`
 *  union (`backend/reward/admin/server-api/.../model/Reward.java`) but
 *  the demo doesn't expose authoring UI for them. They're modelled +
 *  coerced so prod-loaded atoms round-trip through the picker's value
 *  array on swap-day instead of silently dropping to `no_win`.
 *
 *  `card` is a sibling of `card_reward`: prod's CRM-side
 *  `RewardTypeSpec.CARD = "card"`
 *  (`backend/reward/server/server-model/.../RewardTypeSpec.java:11`)
 *  surfaces atoms with `type: "card"` on some load paths, while the
 *  admin DTO `Reward.java` declares only `card_reward`. Prod retool
 *  defensively accepts both
 *  (`RewardItemsModuleShin/lib/RewardItemsChangeHook.js:30`,
 *  `saveCO.js:36`). The demo mirrors that — both are first-class
 *  `RewardType` members; canonicalisation (if any) is the editor's
 *  call, not the union's. */
export type RewardType =
  | 'gc_coin'
  | 'sc_coin'
  | 'free_spin'
  | 'xp_variant'
  | 'purchase_offer'
  | 'random_reward'
  | 'cross_brand'
  | 'third_party'
  | 'collectible_pack'
  | 'avatar_frame'
  | 'avatar'
  | 'meta_game_progress_points'
  | 'gc_sc_coin_bundle'
  | 'card_reward'
  | 'card'
  | 'game_credit'
  | 'usd'
  | 'bonus_deposit'
  | 'no_win'

/** Fields every Reward has regardless of type. */
export interface RewardBase {
  type: RewardType
  rewardCode: string | null
  name: string | null
  rank: number
}

/** Gold-coin reward — whole-coin amount to grant. */
export interface GcCoinReward extends RewardBase {
  type: 'gc_coin'
  gcAmount: string
}

/** Sweeps-coin reward — amount with up to 3 decimals. */
export interface ScCoinReward extends RewardBase {
  type: 'sc_coin'
  scAmount: string
  /** Mirrors prod CoinRewardApiModel.scBonus (proto field 3). Form-gated on
   *  RewardPickerConfig.showScBonus. Persisted on coin_reward_details.sc_bonus. */
  scBonus?: boolean
}

/** Shared free-spin payload — used by both root FS rewards and fallbacks. */
export interface FreeSpinBase {
  count: number
  gameCode: string
  supplierCode: string | null
  bonusCodePrefix: string | null
  bonusCode?: string | null
  betValue: string
  betLevel: number | null
}

/** Nested free-spin fallback — same payload minus rank/rewardCode/name/fallbacks. */
export interface FreeSpinFallback extends FreeSpinBase {
  type: 'free_spin'
}

/** Free-spin root reward — carries up to 2 nested fallbacks (prod cap). */
export interface FreeSpinReward extends RewardBase, FreeSpinBase {
  type: 'free_spin'
  fallbacks: FreeSpinFallback[]
}

/** XP reward tied to a specific XP variant. */
export interface XpVariantReward extends RewardBase {
  type: 'xp_variant'
  variantCode: string
  xpAmount: string
}

/** Purchase-offer reward referencing an offer template + optional discount. */
export interface PurchaseOfferReward extends RewardBase {
  type: 'purchase_offer'
  offerCode: string
  discount: number | null
}

/** Nested random-reward reward referencing a random_reward template by code. */
export interface RandomRewardReward extends RewardBase {
  type: 'random_reward'
  randomRewardTemplateCode: string
}

/** Cross-brand reward — links a reward on another brand by
 *  (linkedBrand, linkedCode). Mirrors the prod admin DTO byte-for-byte:
 *  `backend/reward/admin/server-api/.../model/CrossBrandReward.java`
 *  declares only `linkedBrand: String` and `linkedCode: String`, and prod
 *  retool's `RewardItemsModuleShin/lib/OutputDataTransformer.js:25-27`
 *  emits exactly those two fields. */
export interface CrossBrandReward extends RewardBase {
  type: 'cross_brand'
  linkedBrand: string
  linkedCode: string
}

/** Third-party reward — opaque vendor reward code, matching prod's external
 *  reward surface where fulfillment happens outside the reward engine. */
export interface ThirdPartyReward extends RewardBase {
  type: 'third_party'
  thirdPartyRewardCode: string
}

/** Prototype collectible-card pack reward backed by Card Collections config. */
export interface CollectiblePackReward extends RewardBase {
  type: 'collectible_pack'
  packType: PackType
}

export type AvatarFrameRewardId = SharedAvatarFrameId

/** Prototype avatar-frame cosmetic reward used by gamification prize flows. */
export interface AvatarFrameReward extends RewardBase {
  type: 'avatar_frame'
  frameId: AvatarFrameRewardId
}

/** Prototype profile avatar reward backed by Gamification Suite avatar sets. */
export interface AvatarReward extends RewardBase {
  type: 'avatar'
  avatarId: string
}

/** Meta-game progress reward. Mirrors prod admin DTO
 *  `MetaGameProgressReward` (`@JsonTypeName("meta_game_progress_points")`,
 *  fields: gameType, templateCode, progressPoints, progressUnitName,
 *  progressUnitIcon). `progressPoints` is an Integer on prod — the demo
 *  carries it as a string and casts at the validation/save boundary,
 *  consistent with how other numeric atom fields are handled. */
export interface MetaGameProgressReward extends RewardBase {
  type: 'meta_game_progress_points'
  gameType: string
  templateCode: string
  progressPoints: string
  progressUnitName: string
  progressUnitIcon: string
}

/** Combined GC/SC coin reward — prod admin DTO `GcScCoinBundleReward`
 *  (`backend/reward/admin/server-api/.../model/GcScCoinBundleReward.java`).
 *  No authoring UI in the demo; loaded atoms round-trip unchanged. */
export interface GcScCoinBundleReward extends RewardBase {
  type: 'gc_sc_coin_bundle'
  gcAmount: string
  scAmount: string
}

/** Card reward — prod `CardReward.java` carries no payload (the rewardCode
 *  resolves to a pre-issued card). No authoring UI in the demo; pre-existing
 *  atoms round-trip via rewardCode. */
export interface CardReward extends RewardBase {
  type: 'card_reward'
}

/** CRM-side card variant — prod surfaces atoms with `type: "card"` from
 *  `RewardTypeSpec.CARD` on some load paths, distinct from the admin DTO's
 *  `card_reward` Jackson subtype. No authoring UI; round-trips via rewardCode. */
export interface CardLegacyReward extends RewardBase {
  type: 'card'
}

/** Game credit — prod `GameCreditReward.java` carries `bonusCode: UUID`. */
export interface GameCreditReward extends RewardBase {
  type: 'game_credit'
  bonusCode: string
}

/** USD payout — prod `UsdReward.java` carries `amount: BigDecimal`. */
export interface UsdReward extends RewardBase {
  type: 'usd'
  amount: string
}

/** Bonus deposit — prod `BonusDepositReward.java` carries 20+ fields
 *  spanning bonus settings, segments, dates, etc. The demo doesn't author
 *  these; the loaded payload is preserved verbatim under `passthrough` so
 *  the atom round-trips on save. Adding a typed UI is future scope when
 *  the demo grows a bonus-deposit editor. */
export interface BonusDepositReward extends RewardBase {
  type: 'bonus_deposit'
  passthrough: Record<string, unknown>
}

/** Loss state — used inside random-reward prize tables. No payload. */
export interface NoWinReward extends RewardBase {
  type: 'no_win'
}

/** Any reward — discriminated union over RewardType. */
export type Reward =
  | GcCoinReward
  | ScCoinReward
  | FreeSpinReward
  | XpVariantReward
  | PurchaseOfferReward
  | RandomRewardReward
  | CrossBrandReward
  | ThirdPartyReward
  | CollectiblePackReward
  | AvatarFrameReward
  | AvatarReward
  | MetaGameProgressReward
  | GcScCoinBundleReward
  | CardReward
  | CardLegacyReward
  | GameCreditReward
  | UsdReward
  | BonusDepositReward
  | NoWinReward

/** A reward bundle — the editable "Reward Template" in admin UI. */
export interface RewardBundle {
  code: string | null
  name: string
  active: boolean
  claimedExternally: boolean
  rewards: Reward[]
}

/** Save payload shape for prod Retool's reward-bundle save call. */
export interface SaveRewardBundlePayload {
  rewardBundle: RewardBundle
  /**
   * Prod Retool includes this root field, but the reward backend's
   * SaveRewardBundleRequest only defines `rewardBundle`.
   *
   * Bundle saves still create free-spin campaigns because the reward service
   * hard-codes that behavior internally when persisting new free-spin rewards.
   * This field is therefore an intentional compatibility no-op.
   */
  createFreeSpinCampaign: true
}

// ── Catalog types (from getGameProducts etc.) ───────────────────────────────

/** Free-spin game catalog row. */
export interface GameProduct {
  code: string
  title: string
  supplier_code: string
}

/** Purchase-offer catalog row. Mirrors prod payment.offer_templates surface;
 *  `price` is `NUMERIC(16,2)` end-to-end and travels as a BigDecimal-as-string
 *  through the JSON boundary (CLAUDE.md retool-bridge.md "Amounts are
 *  strings"). Source column changed in migration 0031 (was `price_cents` INT). */
export interface OfferTemplate {
  code: string
  title: string
  price: string
}

/** Random-reward template catalog row. */
export interface RandomRewardTemplate {
  code: string
  name: string
}

/** Display-friendly toggle metadata for a reward type. */
export interface RewardTypeInfo {
  type: RewardType
  label: string
}

/** Display-friendly toggle metadata keyed by every supported reward type. */
export const REWARD_TYPE_INFO: Readonly<Record<RewardType, RewardTypeInfo>> = {
  gc_coin: { type: 'gc_coin', label: 'GC' },
  sc_coin: { type: 'sc_coin', label: 'SC' },
  free_spin: { type: 'free_spin', label: 'Free Spins' },
  xp_variant: { type: 'xp_variant', label: 'XP' },
  purchase_offer: { type: 'purchase_offer', label: 'Purchase Offer' },
  random_reward: { type: 'random_reward', label: 'Random Rewards' },
  cross_brand: { type: 'cross_brand', label: 'Cross Brand' },
  third_party: { type: 'third_party', label: 'Third Party' },
  collectible_pack: { type: 'collectible_pack', label: 'Card Pack' },
  avatar_frame: { type: 'avatar_frame', label: 'Avatar Frame' },
  avatar: { type: 'avatar', label: 'Avatar' },
  meta_game_progress_points: {
    type: 'meta_game_progress_points',
    label: 'Meta-Game Progress',
  },
  // Passthrough types — declared for completeness so REWARD_TYPE_INFO stays
  // total-keyed over RewardType. Not exposed in ALL_REWARD_TYPES, so no
  // toggle renders for them; the labels would only appear if a future
  // editor opted them into its visibleTypes config.
  gc_sc_coin_bundle: { type: 'gc_sc_coin_bundle', label: 'GC + SC Bundle' },
  card_reward: { type: 'card_reward', label: 'Card' },
  card: { type: 'card', label: 'Card (CRM)' },
  game_credit: { type: 'game_credit', label: 'Game Credit' },
  usd: { type: 'usd', label: 'USD' },
  bonus_deposit: { type: 'bonus_deposit', label: 'Bonus Deposit' },
  no_win: { type: 'no_win', label: 'No Win' },
}

/** True when a raw value is one of the supported reward type discriminators. */
export function isRewardType(value: unknown): value is RewardType {
  return typeof value === 'string' && value in REWARD_TYPE_INFO
}

/**
 * Mirrors prod admin DTO `RewardBundle`
 * (`backend/reward/admin/server-api/src/main/java/admin/reward/model/RewardBundle.java`)
 * and the `SaveRewardBundleRequest` envelope at the same package. Reward
 * atoms are dispatched through the polymorphic `coerceReward` (kept
 * exported for feature hydration call sites). Identity intentionally
 * accepts an EMPTY-string `code` because the prod GET contract returns
 * `code: ''` for newly-created-but-not-yet-saved bundles — only a truly
 * missing `code` collapses the bundle to "new" mode.
 */
const bundleDto = defineDto<RewardBundle>({
  identity: (parsed) => typeof parsed['code'] === 'string',
  fields: {
    code: {
      kind: 'string|null',
      camel: 'code',
      snake: 'code',
      empty: null,
    },
    name: requiredString('name'),
    active: bool('active', undefined, { empty: false, loadDefault: false }),
    claimedExternally: bool('claimedExternally', undefined, {
      empty: false,
      loadDefault: false,
    }),
    rewards: {
      kind: 'array',
      camel: 'rewards',
      snake: 'rewards',
      empty: [],
      coerceElement: (raw) => coerceReward(raw),
    },
  },
})

/**
 * Coerce a raw `getBundle` response into a strict-typed RewardBundle. Returns
 * null when the input isn't a plausible bundle so the editor can fall back to
 * "new" mode.
 */
export function coerceLoadedBundle(raw: unknown): RewardBundle | null {
  return bundleDto.coerce(raw)
}

/** Coerce a loose reward-shaped value into a strict-typed Reward union entry. */
export function coerceReward(raw: unknown): Reward {
  const r = asRecord(raw)
  const type = isRewardType(r.type) ? r.type : 'no_win'
  const base = {
    rewardCode: readString(r.rewardCode) || null,
    name: readString(r.name) || null,
    rank: readNumber(r.rank, 0),
  }
  return coerceRewardByType(type, base, r)
}

/** Coerce a loose reward array into strict-typed Reward union entries. */
export function coerceRewardList(raw: unknown): readonly Reward[] {
  return Array.isArray(raw) ? raw.map(coerceReward) : []
}

/** Dispatch the type-specific coercion for one Reward atom. */
function coerceRewardByType(
  type: RewardType,
  base: { rewardCode: string | null; name: string | null; rank: number },
  r: Record<string, unknown>,
): Reward {
  switch (type) {
    case 'gc_coin':
      return { ...base, type, gcAmount: rewardText(r.gcAmount) }
    case 'sc_coin':
      return {
        ...base,
        type,
        scAmount: rewardText(r.scAmount),
        scBonus: readBoolean(r.scBonus),
      }
    case 'free_spin':
      return coerceFreeSpin(base, r)
    case 'xp_variant':
      return {
        ...base,
        type,
        variantCode: rewardText(r.variantCode),
        xpAmount: rewardText(r.xpAmount),
      }
    case 'purchase_offer':
      return {
        ...base,
        type,
        offerCode: rewardText(r.offerCode),
        discount: asNullableNumber(r.discount),
      }
    case 'random_reward':
      return {
        ...base,
        type,
        randomRewardTemplateCode: rewardText(r.randomRewardTemplateCode),
      }
    case 'cross_brand':
      return {
        ...base,
        type,
        linkedBrand: rewardText(r.linkedBrand),
        linkedCode: rewardText(r.linkedCode),
      }
    case 'third_party':
      return {
        ...base,
        type,
        thirdPartyRewardCode: rewardText(r.thirdPartyRewardCode),
      }
    case 'collectible_pack':
      return {
        ...base,
        type,
        packType: coerceCardPackRewardType(r.packType),
      }
    case 'avatar_frame':
      return {
        ...base,
        type,
        frameId: coerceAvatarFrameId(r.frameId),
      }
    case 'avatar':
      return {
        ...base,
        type,
        avatarId: coerceAvatarRewardId(r.avatarId),
      }
    case 'meta_game_progress_points':
      return {
        ...base,
        type,
        gameType: rewardText(r.gameType),
        templateCode: rewardText(r.templateCode),
        progressPoints: rewardText(r.progressPoints),
        progressUnitName: rewardText(r.progressUnitName),
        progressUnitIcon: rewardText(r.progressUnitIcon),
      }
    case 'gc_sc_coin_bundle':
      return {
        ...base,
        type,
        gcAmount: rewardText(r.gcAmount),
        scAmount: rewardText(r.scAmount),
      }
    case 'card_reward':
      return { ...base, type }
    case 'card':
      return { ...base, type }
    case 'game_credit':
      return { ...base, type, bonusCode: rewardText(r.bonusCode) }
    case 'usd':
      return { ...base, type, amount: rewardText(r.amount) }
    case 'bonus_deposit':
      return { ...base, type, passthrough: passthroughOf(r) }
    case 'no_win':
      return { ...base, type }
    default:
      return { ...base, type: 'no_win' }
  }
}

/** Coerce a raw record into a FreeSpinReward, including fallbacks list. */
function coerceFreeSpin(
  base: { rewardCode: string | null; name: string | null; rank: number },
  r: Record<string, unknown>,
): FreeSpinReward {
  const fallbacks = Array.isArray(r.fallbacks) ? r.fallbacks.map(coerceFallback) : []
  return {
    ...base,
    type: 'free_spin',
    ...coerceFsPayload(r),
    fallbacks,
  }
}

/** Coerce a raw record into one FreeSpinFallback row. */
function coerceFallback(raw: unknown): FreeSpinFallback {
  const r = asRecord(raw)
  return { type: 'free_spin', ...coerceFsPayload(r) }
}

/** Coerce the shared free-spin field set (count, gameCode, betValue, …). */
function coerceFsPayload(r: Record<string, unknown>): FreeSpinBase {
  return {
    count: readNumber(r.count, 0),
    gameCode: rewardText(r.gameCode),
    supplierCode: typeof r.supplierCode === 'string' ? r.supplierCode : null,
    bonusCodePrefix: typeof r.bonusCodePrefix === 'string' ? r.bonusCodePrefix : null,
    bonusCode: typeof r.bonusCode === 'string' ? r.bonusCode : null,
    betValue: rewardText(r.betValue),
    betLevel: asNullableNumber(r.betLevel),
  }
}

/** Coerce reward amount/code fields without broad object/boolean stringification. */
function rewardText(value: unknown): string {
  return readStringOrNumber(value)
}

/** Strip RewardBase keys from a raw record — used for the bonus_deposit
 *  passthrough payload so loaded fields round-trip on save. */
function passthroughOf(r: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(r)) {
    if (k === 'type' || k === 'rewardCode' || k === 'name' || k === 'rank') continue
    out[k] = v
  }
  return out
}
