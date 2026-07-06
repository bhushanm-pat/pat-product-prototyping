// Save-payload serializer — prod-parity projection of `QuestlineTemplate` to
// the wire DTO (`SaveQuestlineTemplatePayload`).
//
// Mirrors prod `QLTemplateFormsTransformer.js` byte-for-byte:
//   • per-event inapplicable quest fields are OMITTED (not nulled)
//   • for FIGMA_SIMPLE_LIST, quest `rewardCodes`/`randomRewardCodes` omitted
//   • `gameCodes`/`suppliers` deduplicated (prod backend bug workaround)
//   • empty-string URLs unset (termUrl, actionUrl, rewardIconUrl, etc.)
//   • `figmaImages.questImages` rebuilt from current quests by `questKey`
//   • action targets sorted by implicit priority (QL→CO→PO→GAME→URL);
//     URL auto-appended from `quest.actionUrl` when non-URL targets exist

import type {
  ActionTarget,
  ActionTargetType,
  CountryPurchaseThreshold,
  FigmaImages,
  FigmaQuestImages,
  Milestone,
  PlacementConfig,
  Quest,
  QuestlineTemplate,
  SaveDetailView,
  SaveMilestone,
  SavePlacementConfig,
  SaveQuest,
  SaveQuestlineTemplate,
  SaveQuestlineTemplatePayload,
} from './types'
import { EMPTY_FIGMA_IMAGES } from './types'
import {
  applicableQuestFields,
  isSequentialType,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import { placementUsesSecondaryUrl } from './placementRules'

/** Build the prod-shape envelope sent to questlineTemplateCreate /
 *  questlineTemplateUpdate. The payload references rewards only by
 *  `rewardCodes` — never embedded atoms. */
export function buildSavePayload(t: QuestlineTemplate): SaveQuestlineTemplatePayload {
  const isSeq = isSequentialType(t.questlineType)
  const isFigma = t.detailView.type === 'FIGMA_SIMPLE_LIST'
  const visibleDetailView = {
    ...t.detailView,
    theme: isFigma ? null : t.detailView.theme,
    completedHeaderUrl: isSeq ? t.detailView.completedHeaderUrl : null,
    linkBackToSelectedQuestlineTemplateCode: isSeq ? t.detailView.linkBackToSelectedQuestlineTemplateCode : null,
  }
  const detailView: SaveDetailView = isFigma
    ? {
        ...visibleDetailView,
        figmaImages: rebuildFigmaQuestImages(visibleDetailView.figmaImages ?? EMPTY_FIGMA_IMAGES, t.quests),
      }
    : { ...visibleDetailView, figmaImages: {} }

  // `version` is a demo-side optimistic-lock counter; prod's
  // CreateOrUpdateQuestlineTemplateAdminRequest does not declare it.
  // SaveQuestlineTemplate omits the field so the wire payload doesn't carry
  // it — the demo RPC bumps the column server-side from the existing row.
  const {
    version: _omit,
    templateId,
    templateCode,
    availableFrom,
    availableTo,
    termUrl,
    initialUnlockedCount,
    optInRequired,
    detailView: _detailView,
    placements: _placements,
    quests: _quests,
    milestones: _milestones,
    ...rest
  } = t
  const out: SaveQuestlineTemplate = {
    ...rest,
    detailView,
    placements: t.placements.map(serializePlacement),
    quests: t.quests.map((q, i) => serializeQuest(q, i, isFigma)),
    milestones: t.milestones.map(serializeMilestone),
  }
  if (templateId !== null) out.templateId = templateId
  if (templateCode !== null && templateCode.length > 0) {
    out.templateCode = templateCode
  }
  if (termUrl !== null && termUrl.length > 0) out.termUrl = termUrl
  if (t.timeLimited) {
    out.availableFrom = availableFrom
    out.availableTo = availableTo
  }
  if (isSeq) out.initialUnlockedCount = initialUnlockedCount
  else out.optInRequired = optInRequired
  return { questlineTemplate: out }
}

/** Project a placement to wire shape: blank optional URLs omitted. */
function serializePlacement(p: PlacementConfig): SavePlacementConfig {
  const out: SavePlacementConfig = {
    placementTemplateId: p.placementTemplateId,
    type: p.type,
    theme: p.theme,
  }
  if (p.id !== null) out.id = p.id
  assignNonBlank(out, 'url1', p.url1)
  if (placementUsesSecondaryUrl(p.type)) assignNonBlank(out, 'url2', p.url2)
  return out
}

/** Assign an optional string only when prod transformer would keep it. */
type OptionalPlacementStringKey = 'url1' | 'url2'

/** Assign a placement URL only when QLTemplateFormsTransformer.js keeps it. */
function assignNonBlank(out: SavePlacementConfig, key: OptionalPlacementStringKey, value: string | null): void {
  if (value !== null && value.length > 0) {
    out[key] = value
  }
}

/** Project a quest to wire shape, omitting per-event-inapplicable fields. */
function serializeQuest(q: Quest, ranking: number, isFigma: boolean): SaveQuest {
  const keep = new Set<keyof Quest>(applicableQuestFields(q.progressEvent))
  const base: SaveQuest = {
    name: q.name,
    displayName: q.displayName,
    progressEvent: q.progressEvent,
    ranking,
    actionTargets: finalActionTargets(q),
  }
  if (q.id !== null) base.id = q.id
  if (q.displayDescription !== null && q.displayDescription.length > 0) {
    base.displayDescription = q.displayDescription
  }
  if (q.actionUrl !== null && q.actionUrl.length > 0) base.actionUrl = q.actionUrl
  if (q.rewardIconUrl !== null && q.rewardIconUrl.length > 0) {
    base.rewardIconUrl = q.rewardIconUrl
  }
  if (!isFigma) {
    base.rewardCodes = q.rewardCodes
    base.randomRewardCodes = q.randomRewardCodes
  }
  assignApplicableQuestFields(base, q, keep)
  return base
}

/** Copy each per-event-applicable field from `q` onto the wire payload. */
function assignApplicableQuestFields(out: SaveQuest, q: Quest, keep: Set<keyof Quest>): void {
  if (keep.has('unitsToCompletion')) out.unitsToCompletion = q.unitsToCompletion
  if (keep.has('currencyFilter')) out.currencyFilter = q.currencyFilter
  assignNullableStringField(out, q, keep, 'xpVariantCode')
  assignNullableStringField(out, q, keep, 'purchaseCurrency')
  assignNullableStringField(out, q, keep, 'purchaseOfferTemplateCode')
  assignNullableStringField(out, q, keep, 'minAmount')
  assignNullableStringField(out, q, keep, 'minWager')
  assignNullableStringField(out, q, keep, 'minEntryFee')
  if (keep.has('countryPurchaseThresholds')) {
    out.countryPurchaseThresholds = serializeCountryPurchaseThresholds(q)
  }
  if (keep.has('maxRank') && q.maxRank !== null) out.maxRank = q.maxRank
  if (keep.has('gameCodes')) out.gameCodes = uniqStrings(q.gameCodes)
  if (keep.has('suppliers')) out.suppliers = uniqStrings(q.suppliers)
  if (keep.has('gameTypes')) out.gameTypes = uniqStrings(q.gameTypes)
}

/** Quest field keys whose wire shape is `string | null`. */
type NullableStringQuestKey =
  'xpVariantCode' | 'purchaseCurrency' | 'purchaseOfferTemplateCode' | 'minAmount' | 'minWager' | 'minEntryFee'

/** Copy a nullable-string quest field onto the wire payload when applicable. */
function assignNullableStringField(
  out: SaveQuest,
  q: Quest,
  keep: Set<keyof Quest>,
  key: NullableStringQuestKey,
): void {
  const v = q[key]
  if (keep.has(key) && v !== null) out[key] = v
}

/** Serialize countryPurchaseThresholds for the wire payload. Mirrors prod
 *  QLTemplateFormsTransformer.js: filter to non-empty currency + positive
 *  minAmount, format amounts to two decimals, merge the base
 *  purchaseCurrency/minAmount as a threshold entry (dedup by currency). */
function serializeCountryPurchaseThresholds(q: Quest): CountryPurchaseThreshold[] {
  const byCurrency = new Map<string, CountryPurchaseThreshold>()
  for (const t of q.countryPurchaseThresholds) {
    if (t.currency.length === 0) continue
    const amt = parseFloat(t.minAmount)
    if (!Number.isFinite(amt) || amt <= 0) continue
    byCurrency.set(t.currency, {
      currency: t.currency,
      minAmount: amt.toFixed(2),
    })
  }
  const baseCurrency = q.purchaseCurrency
  const baseAmount = q.minAmount !== null ? parseFloat(q.minAmount) : NaN
  if (baseCurrency !== null && baseCurrency.length > 0 && Number.isFinite(baseAmount) && baseAmount > 0) {
    byCurrency.set(baseCurrency, {
      currency: baseCurrency,
      minAmount: baseAmount.toFixed(2),
    })
  }
  return Array.from(byCurrency.values())
}

/** Project a milestone to wire shape, omitting blank icon URLs. */
function serializeMilestone(m: Milestone): SaveMilestone {
  const out: SaveMilestone = {
    progressRequiredPercentage: m.progressRequiredPercentage,
    rewardCodes: m.rewardCodes,
    randomRewardCodes: m.randomRewardCodes,
  }
  if (m.id !== null) out.id = m.id
  if (m.rewardIconUrl.length > 0) out.rewardIconUrl = m.rewardIconUrl
  return out
}

const ACTION_TARGET_ORDER: Record<ActionTargetType, number> = {
  QUESTLINE: 0,
  CHAIN_OFFER: 1,
  PURCHASE_OFFER: 2,
  GAME: 3,
  URL: 4,
}

/** Auto-append URL target from quest.actionUrl when non-URL targets exist
 *  (prod behavior QLTemplateFormsTransformer.js:193-200) then sort. */
function finalActionTargets(q: Quest): ActionTarget[] {
  const existing = [...q.actionTargets]
  const hasUrl = existing.some((t) => t.type === 'URL')
  const hasNonUrl = existing.some((t) => t.type !== 'URL')
  if (!hasUrl && hasNonUrl && q.actionUrl !== null && q.actionUrl.length > 0) {
    existing.push({ type: 'URL', url: q.actionUrl })
  }
  return orderActionTargets(existing)
}

/** Sort action targets by implicit priority (prod order, URL last). */
export function orderActionTargets(ts: readonly ActionTarget[]): ActionTarget[] {
  return [...ts].sort((a, b) => ACTION_TARGET_ORDER[a.type] - ACTION_TARGET_ORDER[b.type])
}

/** Return a deduplicated copy of the input string array, preserving order. */
function uniqStrings(arr: readonly string[]): string[] {
  return Array.from(new Set(arr))
}

/** Rebuild `figmaImages.questImages` keyed off the current quest names —
 *  preserves values for matching questKeys, drops stale, adds blanks for new. */
export function rebuildFigmaQuestImages(figma: FigmaImages, quests: readonly Quest[]): FigmaImages {
  const byKey = new Map<string, FigmaQuestImages>()
  for (const img of figma.questImages) byKey.set(img.questKey, img)
  const questImages: FigmaQuestImages[] = quests.map((q) => {
    const found = byKey.get(q.name)
    return (
      found ?? {
        questKey: q.name,
        locked: null,
        active: null,
        unclaimed: null,
        completed: null,
      }
    )
  })
  return { ...figma, questImages }
}
