import {
  CARD_COLLECTION_CONFIGS,
  CARD_PACK_CONFIGS,
  getCardPackOptions,
  type CardCollectionConfig,
  type CardPackOption,
  type CardCollectionSetConfig,
  type CardPackConfig,
} from '@/shared/gamification/cardCollections'

export type CardCollectionRow = CardCollectionConfig
export type CardPackRow = CardPackConfig

export const EMPTY_CARD_COLLECTION: CardCollectionConfig = {
  code: '',
  name: '',
  status: 'draft',
  owner: '',
  season: 1,
  startDate: '',
  endDate: '',
  bannerImage: '',
  cardBack: '',
  description: '',
  packCodes: [],
  modified_at: '',
  sets: [],
}

export const EMPTY_CARD_PACK: CardPackConfig = {
  code: 'basic',
  type: 'basic',
  displayName: '',
  status: 'draft',
  owner: '',
  collectionCode: '',
  image: '',
  cardCount: 1,
  probabilities: { star1: 1, star2: 0, star3: 0, star4: 0, star5: 0 },
  guaranteedMinStar: 0,
  guaranteedNewCards: 0,
  starPrice: null,
  rewardCode: '',
  description: '',
  modified_at: '',
}

/** Returns configurable card-collection rows for the local Retool list host. */
export function cardCollectionRows(): CardCollectionRow[] {
  return CARD_COLLECTION_CONFIGS.map((collection) => ({
    ...collection,
    packCodes: [...collection.packCodes],
    sets: collection.sets.map((set) => ({ ...set })),
  }))
}

/** Returns one card-collection payload for the Retool editor host. */
export function loadedCardCollection(code: string | null): Record<string, unknown> {
  if (code === null) return { ...EMPTY_CARD_COLLECTION, packCodes: [], sets: [] }
  const match = CARD_COLLECTION_CONFIGS.find((collection) => collection.code === code)
  return match === undefined
    ? {}
    : {
        ...match,
        packCodes: [...match.packCodes],
        sets: match.sets.map((set) => ({ ...set })),
      }
}

/** Creates a blank set row for the card-collection editor. */
export function createEmptyCardCollectionSet(index: number): CardCollectionSetConfig {
  return {
    code: `set-${String(index + 1)}`,
    name: '',
    image: '',
    baseColor: '',
    headerImage: '',
    cardCount: 9,
    rewardsSummary: '',
  }
}

/** Returns configurable card-pack rows for the local Retool list host. */
export function cardPackRows(): CardPackRow[] {
  return CARD_PACK_CONFIGS.map((pack) => ({ ...pack, probabilities: { ...pack.probabilities } }))
}

/** Returns one card-pack payload for the Retool editor host. */
export function loadedCardPack(code: string | null): Record<string, unknown> {
  if (code === null) return { ...EMPTY_CARD_PACK, probabilities: { ...EMPTY_CARD_PACK.probabilities } }
  const match = CARD_PACK_CONFIGS.find((pack) => pack.code === code)
  return match === undefined ? {} : { ...match, probabilities: { ...match.probabilities } }
}

/** Creates the allowed pack-code options for card-collection editors. */
export function cardPackCodeOptions(): CardPackOption[] {
  return getCardPackOptions()
}
