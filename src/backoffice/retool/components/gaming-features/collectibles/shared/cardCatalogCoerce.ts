import { coerceRows } from '@/backoffice/retool/shared/array'
import { asNumber, asString, asStringArray } from '@/backoffice/retool/shared/list'
import { asRecord } from '@/backoffice/retool/shared/retool'
import { isCardLifecycleStatus } from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardLifecycleStatus'
import {
  isPackType,
  type CardCollectionConfig,
  type CardCollectionSetConfig,
  type CardPackConfig,
  type PackType,
  type StarProbabilities,
} from '@/shared/gamification/cardCollections'

/** Coerce a Retool object into star probabilities, defaulting to a safe one-star pack. */
export function coerceStarProbabilities(raw: unknown): StarProbabilities {
  if (raw === null || typeof raw !== 'object') return { star1: 1, star2: 0, star3: 0, star4: 0, star5: 0 }
  const r = asRecord(raw)
  return {
    star1: asNumber(r.star1),
    star2: asNumber(r.star2),
    star3: asNumber(r.star3),
    star4: asNumber(r.star4),
    star5: asNumber(r.star5),
  }
}

/** Coerce a loaded card-pack editor payload, accepting partial identity fields for repair. */
export function coerceLoadedCardPack(raw: unknown): CardPackConfig | null {
  const r = asRecord(raw)
  const displayName = asString(r.displayName)
  const code = isPackType(r.code) ? r.code : 'basic'
  if (displayName.length === 0 && asString(r.image).length === 0) return null
  return coerceCardPackFields(r, code, displayName)
}

/** Coerce a card-pack list row, rejecting rows without stable row identity. */
export function coerceCardPackRow(raw: unknown): CardPackConfig | null {
  const r = asRecord(raw)
  const code = isPackType(r.code) ? r.code : null
  const displayName = asString(r.displayName)
  if (code === null || displayName.length === 0) return null
  return coerceCardPackFields(r, code, displayName)
}

function coerceCardPackFields(r: Record<string, unknown>, code: PackType, displayName: string): CardPackConfig {
  return {
    code,
    type: isPackType(r.type) ? r.type : code,
    displayName,
    status: isCardLifecycleStatus(r.status) ? r.status : 'draft',
    owner: asString(r.owner),
    collectionCode: asString(r.collectionCode),
    image: asString(r.image),
    cardCount: asNumber(r.cardCount),
    probabilities: coerceStarProbabilities(r.probabilities),
    guaranteedMinStar: asNumber(r.guaranteedMinStar),
    guaranteedNewCards: asNumber(r.guaranteedNewCards),
    starPrice: r.starPrice === null ? null : asNumber(r.starPrice),
    rewardCode: asString(r.rewardCode),
    description: asString(r.description),
    modified_at: asString(r.modified_at),
  }
}

/** Coerce a loaded card-collection editor payload, accepting incomplete fields for repair. */
export function coerceLoadedCardCollection(raw: unknown): CardCollectionConfig | null {
  const r = asRecord(raw)
  const code = asString(r.code)
  const name = asString(r.name)
  if (code.length === 0 && name.length === 0) return null
  return coerceCardCollectionFields(r, code, name, false)
}

/** Coerce a card-collection list row, rejecting rows without stable row identity. */
export function coerceCardCollectionRow(raw: unknown): CardCollectionConfig | null {
  const r = asRecord(raw)
  const code = asString(r.code)
  const name = asString(r.name)
  if (code.length === 0 || name.length === 0) return null
  return coerceCardCollectionFields(r, code, name, true)
}

function coerceCardCollectionFields(
  r: Record<string, unknown>,
  code: string,
  name: string,
  requireSetIdentity: boolean,
): CardCollectionConfig {
  const sets = Array.isArray(r.sets) ? coerceRows(r.sets, (set) => coerceCollectionSet(set, requireSetIdentity)) : []
  return {
    code,
    name,
    status: isCardLifecycleStatus(r.status) ? r.status : 'draft',
    owner: asString(r.owner),
    season: asNumber(r.season),
    startDate: asString(r.startDate),
    endDate: asString(r.endDate),
    bannerImage: asString(r.bannerImage),
    cardBack: asString(r.cardBack),
    description: asString(r.description),
    packCodes: asStringArray(r.packCodes).filter(isPackType),
    modified_at: asString(r.modified_at),
    sets,
  }
}

function coerceCollectionSet(raw: unknown, requireIdentity: boolean): CardCollectionSetConfig | null {
  if (raw === null || typeof raw !== 'object') return null
  const r = asRecord(raw)
  const code = asString(r.code)
  const name = asString(r.name)
  if (requireIdentity && (code.length === 0 || name.length === 0)) return null
  return {
    code,
    name,
    image: asString(r.image),
    baseColor: asString(r.baseColor),
    headerImage: asString(r.headerImage),
    cardCount: asNumber(r.cardCount),
    rewardsSummary: asString(r.rewardsSummary),
  }
}
