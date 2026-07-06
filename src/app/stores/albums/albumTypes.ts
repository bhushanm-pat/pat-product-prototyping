/**
 * Album System Types
 *
 * Data model: Album → AlbumSet[] → AlbumCard[]
 * OwnedCards: Map<cardId, { count, isNew }>
 */

export type AlbumStatus = 'active' | 'completed' | 'expired'

export type RewardType = 'gc' | 'sc' | 'free_spins' | 'random_reward' | 'xp'

export interface AlbumReward {
  type: RewardType
  /** Numeric reward value. Renderers format for display with `formatCompact`. */
  amount: number
  label: string
  icon: string
}

export interface AlbumCard {
  id: string
  setId: string
  name: string
  rarity: 1 | 2 | 3 | 4 | 5
  frontImage: string
}

export interface AlbumSet {
  id: string
  albumId: string
  name: string
  image: string
  baseColor: string
  /** Wide 16:9 banner image for the set detail popup header */
  headerImage: string
  cards: AlbumCard[]
  /** 1-4 rewards earned for completing this set */
  rewards: AlbumReward[]
}

/** Custom font configuration for an album. When set, this font is used for banner text and set names. */
export interface AlbumFont {
  /** Font family name (as registered in @font-face) */
  family: string
  /** URL to the font file (woff2) */
  src: string
}

export interface Album {
  id: string
  name: string
  season: number
  bannerImage: string
  /** Card back image for this album (each season has a unique card back) */
  cardBack: string
  status: AlbumStatus
  startDate: string
  endDate: string
  sets: AlbumSet[]
  rewards: AlbumReward[]
  /** Optional custom font — if omitted, the site default font (Lato) is used */
  customFont?: AlbumFont
  /**
   * Brand ids this album is the active album for. Undefined = generic album
   * serving every brand without a brand-targeted active album.
   */
  targetBrands?: readonly string[]
}

export interface OwnedCardEntry {
  cardId: string
  count: number
  isNew: boolean
}

export interface DrawnCard {
  card: AlbumCard
  isNew: boolean
  isDuplicate: boolean
}

/** Configuration for the draw algorithm, passed from pack definitions */
export interface PackDrawConfig {
  /** Star probability distribution (values must sum to 1.0) */
  probabilities?: { star1: number; star2: number; star3: number; star4: number; star5: number }
  /** At least one card will have this minimum star rating (0 = no guarantee) */
  guaranteedMinStar?: number
  /** Number of cards guaranteed to be new to the user (0 = no guarantee) */
  guaranteedNewCards?: number
  /** Spotlight promo: set whose unowned cards get boosted odds (absent = no spotlight, draw unchanged) */
  spotlightSetCode?: string
  /** Spotlight promo: likelihood factor applied when replacing a duplicate with a spotlight-set card */
  spotlightFactor?: number
}
