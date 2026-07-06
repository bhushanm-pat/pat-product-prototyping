import { assertSavedAtomsMatchSlots, type SavedAtom } from '@/backoffice/retool/shared/retool'
import type { Reward, RewardType } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type {
  ChainOfferItem,
  ChainOfferItemOffer,
  ChainOfferItemOfferType,
  ChainOfferTemplate,
  MapType,
  SaveChainOfferTemplatePayload,
} from './types'
import { blankOffer } from './types'
import { rerankItems } from './itemList'

/** Optional context threaded through buildSavePayload + buildFormState. */
export interface BuildPayloadContext {
  mapTypes: readonly MapType[]
}

const EMPTY_BUILD_CONTEXT: BuildPayloadContext = { mapTypes: [] }

/** Resolve the active map type's `feature_key` from the catalog. */
export function getMapTypeFeatureKey(mapTypes: readonly MapType[], code: string): string {
  if (code.length === 0) return ''
  const found = mapTypes.find((mapType) => mapType.code === code)
  return found?.feature_key ?? ''
}

function rewardTypeToWireType(type: RewardType): ChainOfferItemOfferType {
  switch (type) {
    case 'gc_coin':
    case 'gc_sc_coin_bundle':
      return 'GC'
    case 'sc_coin':
      return 'SC'
    case 'free_spin':
      return 'FREE_SPINS'
    case 'random_reward':
      return 'RANDOM_REWARD'
    case 'third_party':
      return 'THIRD_PARTY'
    case 'collectible_pack':
    case 'card_reward':
    case 'card':
      return 'CARD'
    case 'xp_variant':
    case 'meta_game_progress_points':
      return 'GC'
    case 'purchase_offer':
    case 'cross_brand':
    case 'avatar_frame':
    case 'avatar':
    case 'game_credit':
    case 'usd':
    case 'bonus_deposit':
    case 'no_win':
      return 'UNKNOWN'
  }
}

/** A staged reward atom paired with its FREE-item slot. */
export interface DraftAtomSlot {
  atom: Reward
  itemIndex: number
  rewardIndex: number
}

/** Walk every FREE item and emit its draft rewards as a flat atom list. */
export function collectDraftAtoms(template: ChainOfferTemplate): DraftAtomSlot[] {
  const out: DraftAtomSlot[] = []
  template.items.forEach((item, itemIndex) => {
    if (item.type !== 'FREE') return
    item.draftRewards.forEach((atom, rewardIndex) => {
      out.push({ atom, itemIndex, rewardIndex })
    })
  })
  return out
}

export type { SavedAtom }

/** Splice saved reward codes back onto each FREE item's draft rewards. */
export function spliceRewardCodes(
  template: ChainOfferTemplate,
  slots: readonly DraftAtomSlot[],
  saved: readonly SavedAtom[],
): ChainOfferTemplate {
  assertSavedAtomsMatchSlots(slots, saved)
  const stampedByItem = new Map<number, Reward[]>()
  slots.forEach((slot, index) => {
    const savedAtom = saved[index]
    if (savedAtom === undefined) return
    const stamped: Reward = { ...slot.atom, rewardCode: savedAtom.rewardCode }
    const itemRewards = stampedByItem.get(slot.itemIndex) ?? []
    itemRewards[slot.rewardIndex] = stamped
    stampedByItem.set(slot.itemIndex, itemRewards)
  })
  return {
    ...template,
    items: template.items.map((item, index) => {
      if (item.type !== 'FREE') return item
      const stamped = stampedByItem.get(index)
      if (stamped === undefined) return item
      const merged = item.draftRewards.map((atom, rewardIndex) => stamped[rewardIndex] ?? atom)
      return { ...item, draftRewards: merged }
    }),
  }
}

function buildFreeItemContent(item: ChainOfferItem): ChainOfferItemOffer[] {
  const drafts: ChainOfferItemOffer[] = item.draftRewards.map((atom) => {
    const offer = blankOffer(rewardTypeToWireType(atom.type))
    offer.rewardCode = atom.rewardCode
    if (atom.type === 'third_party') {
      offer.thirdPartyRewardCode = atom.thirdPartyRewardCode
    }
    return offer
  })
  const orphans: ChainOfferItemOffer[] = item.rewardCodes.map((code) => {
    const offer = blankOffer('UNKNOWN')
    offer.rewardCode = code
    return offer
  })
  return [...drafts, ...orphans]
}

/** Build the flat prod-shaped save payload from the in-memory template. */
export function buildSavePayload(
  template: ChainOfferTemplate,
  ctx: BuildPayloadContext = EMPTY_BUILD_CONTEXT,
): SaveChainOfferTemplatePayload {
  const items = rerankItems(template.items).map((item) => {
    if (item.type === 'FREE') {
      return {
        ...item,
        content: buildFreeItemContent(item),
        rewardCodes: [],
        draftRewards: [],
      }
    }
    return { ...item, rewardCodes: [], draftRewards: [] }
  })
  const hasCatalog = ctx.mapTypes.length > 0
  const featureKey = hasCatalog ? getMapTypeFeatureKey(ctx.mapTypes, template.mapType.code) : ''
  const isDynamicFigma = featureKey === 'dynamic_figma'
  const isFigma = featureKey === 'figma'
  const figmaTheme = isDynamicFigma ? null : template.figmaTheme
  const dynamicFigmaThemeId = !hasCatalog || isDynamicFigma ? template.dynamicFigmaThemeId : null
  const dynamicFigmaTheme = null
  const mapTypeParams = isDynamicFigma || isFigma ? null : template.mapType.params
  return {
    ...template,
    availableFrom: template.isTimeLimited ? template.availableFrom : null,
    availableTo: template.isTimeLimited ? template.availableTo : null,
    mapType: { code: template.mapType.code, params: mapTypeParams },
    figmaTheme,
    dynamicFigmaThemeId,
    dynamicFigmaTheme,
    items,
  }
}

/** Slot descriptor sent to Retool, parallel to `atoms[]`. */
export interface ChainOfferAtomSlot {
  itemIndex: number
  rewardIndex: number
}

/** Shape published to Retool's `formState` output every render. */
export interface ChainOfferFormState {
  chainOffer: ChainOfferTemplate
  atoms: Reward[]
  atomSlots: ChainOfferAtomSlot[]
}

/** Emit the full save-form-state envelope: chain offer payload + atoms + slots. */
export function buildFormState(
  template: ChainOfferTemplate,
  ctx: BuildPayloadContext = EMPTY_BUILD_CONTEXT,
): ChainOfferFormState {
  const slots = collectDraftAtoms(template)
  return {
    chainOffer: buildSavePayload(template, ctx),
    atoms: slots.map((slot) => slot.atom),
    atomSlots: slots.map((slot) => ({
      itemIndex: slot.itemIndex,
      rewardIndex: slot.rewardIndex,
    })),
  }
}
