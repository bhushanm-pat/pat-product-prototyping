import { FRONTIER_TRAIL_SETS } from './frontierTrailSets'

export type CardCollectionStatus = 'active' | 'draft' | 'retired'
export type CardPackStatus = 'active' | 'draft' | 'retired'
export const CARD_PACK_TYPES = ['basic', 'gold', 'diamond', 'cheater', 'royal_purple'] as const
export type PackType = (typeof CARD_PACK_TYPES)[number]
export const CARD_PACK_VALUE_ORDER: readonly PackType[] = ['royal_purple', 'diamond', 'gold', 'cheater', 'basic']

export interface StarProbabilities {
  star1: number
  star2: number
  star3: number
  star4: number
  star5: number
}

export interface CardCollectionCardConfig {
  name: string
  image: string
}

export interface CardCollectionSetConfig {
  code: string
  name: string
  image: string
  baseColor: string
  headerImage: string
  cardCount: number
  rewardsSummary: string
  /**
   * Optional explicit collectible list in rarity-pattern order
   * [1,1,1,2,2,3,3,4,5] — index 8 is the 5★ legendary. When omitted,
   * the album builder falls back to the generated name/image pools.
   */
  cards?: readonly CardCollectionCardConfig[]
}

export interface CardCollectionConfig {
  code: string
  name: string
  status: CardCollectionStatus
  owner: string
  season: number
  startDate: string
  endDate: string
  bannerImage: string
  cardBack: string
  description: string
  packCodes: readonly PackType[]
  modified_at: string
  sets: readonly CardCollectionSetConfig[]
  /**
   * Brand ids this collection is the active album for. Undefined = generic
   * collection serving every brand without a brand-specific active collection.
   */
  targetBrands?: readonly string[]
  /** Player-facing one-line season tease (shown in the prior season's recap). */
  teaser?: string
}

export interface PackDefinition {
  type: PackType
  displayName: string
  image: string
  cardCount: number
  probabilities: StarProbabilities
  guaranteedMinStar: number
  guaranteedNewCards: number
}

export interface CardPackConfig extends PackDefinition {
  code: PackType
  status: CardPackStatus
  owner: string
  collectionCode: string
  starPrice: number | null
  rewardCode: string
  description: string
  modified_at: string
}

export interface CardPackOption {
  value: PackType
  label: string
}

const SET_ICONS = '/assets/images/set-icons'
const SET_HEADERS = '/assets/images/set-headers'
const PACKS_PATH = '/assets/images/cards/packs'
const CARD_PACK_TYPE_SET = new Set<string>(CARD_PACK_TYPES)

export const CURRENT_CARD_COLLECTION_SETS: readonly CardCollectionSetConfig[] = [
  {
    code: 'cute-pets',
    name: 'Cute Pets',
    image: `${SET_ICONS}/pets.webp`,
    baseColor: 'rgb(79 195 247)',
    headerImage: `${SET_HEADERS}/pets.webp`,
    cardCount: 9,
    rewardsSummary: '5K GC',
  },
  {
    code: 'farm-friends',
    name: 'Farm Friends',
    image: `${SET_ICONS}/farm.webp`,
    baseColor: 'rgb(102 187 106)',
    headerImage: `${SET_HEADERS}/farm.webp`,
    cardCount: 9,
    rewardsSummary: '10K GC, 1 Free SC',
  },
  {
    code: 'wild-wonders',
    name: 'Wild Wonders',
    image: `${SET_ICONS}/wildlife.webp`,
    baseColor: 'rgb(255 167 38)',
    headerImage: `${SET_HEADERS}/wildlife.webp`,
    cardCount: 9,
    rewardsSummary: '15K GC, 2 Free SC, 9 Free Spins',
  },
  {
    code: 'dream-beasts',
    name: 'Dream Beasts',
    image: `${SET_ICONS}/fantasy.webp`,
    baseColor: 'rgb(171 71 188)',
    headerImage: `${SET_HEADERS}/fantasy.webp`,
    cardCount: 9,
    rewardsSummary: '20K GC, 3 Free SC, 12 Free Spins, 200 XP',
  },
  {
    code: 'puppy-love',
    name: 'Puppy Love',
    image: `${SET_ICONS}/pets.webp`,
    baseColor: 'rgb(129 212 250)',
    headerImage: `${SET_HEADERS}/pets.webp`,
    cardCount: 9,
    rewardsSummary: '25K GC',
  },
  {
    code: 'barnyard-buddies',
    name: 'Barnyard Buddies',
    image: `${SET_ICONS}/farm.webp`,
    baseColor: 'rgb(165 214 167)',
    headerImage: `${SET_HEADERS}/farm.webp`,
    cardCount: 9,
    rewardsSummary: '30K GC, 4 Free SC',
  },
  {
    code: 'forest-cubs',
    name: 'Forest Cubs',
    image: `${SET_ICONS}/wildlife.webp`,
    baseColor: 'rgb(255 183 77)',
    headerImage: `${SET_HEADERS}/wildlife.webp`,
    cardCount: 9,
    rewardsSummary: '35K GC, 5 Free SC, 21 Free Spins',
  },
  {
    code: 'mythic-babies',
    name: 'Mythic Babies',
    image: `${SET_ICONS}/fantasy.webp`,
    baseColor: 'rgb(186 104 200)',
    headerImage: `${SET_HEADERS}/fantasy.webp`,
    cardCount: 9,
    rewardsSummary: '40K GC, 6 Free SC, 24 Free Spins, 400 XP',
  },
  {
    code: 'best-friends',
    name: 'Best Friends',
    image: `${SET_ICONS}/pets.webp`,
    baseColor: 'rgb(77 182 172)',
    headerImage: `${SET_HEADERS}/pets.webp`,
    cardCount: 9,
    rewardsSummary: '45K GC',
  },
  {
    code: 'country-life',
    name: 'Country Life',
    image: `${SET_ICONS}/farm.webp`,
    baseColor: 'rgb(174 213 129)',
    headerImage: `${SET_HEADERS}/farm.webp`,
    cardCount: 9,
    rewardsSummary: '50K GC, 8 Free SC',
  },
  {
    code: 'nature-trail',
    name: 'Nature Trail',
    image: `${SET_ICONS}/wildlife.webp`,
    baseColor: 'rgb(255 138 101)',
    headerImage: `${SET_HEADERS}/wildlife.webp`,
    cardCount: 9,
    rewardsSummary: '55K GC, 8 Free SC, 33 Free Spins',
  },
  {
    code: 'enchanted',
    name: 'Enchanted',
    image: `${SET_ICONS}/fantasy.webp`,
    baseColor: 'rgb(149 117 205)',
    headerImage: `${SET_HEADERS}/fantasy.webp`,
    cardCount: 9,
    rewardsSummary: '60K GC, 9 Free SC, 36 Free Spins, 600 XP',
  },
  {
    code: 'cozy-pals',
    name: 'Cozy Pals',
    image: `${SET_ICONS}/pets.webp`,
    baseColor: 'rgb(100 181 246)',
    headerImage: `${SET_HEADERS}/pets.webp`,
    cardCount: 9,
    rewardsSummary: '65K GC',
  },
  {
    code: 'harvest-time',
    name: 'Harvest Time',
    image: `${SET_ICONS}/farm.webp`,
    baseColor: 'rgb(139 195 74)',
    headerImage: `${SET_HEADERS}/farm.webp`,
    cardCount: 9,
    rewardsSummary: '70K GC, 11 Free SC',
  },
  {
    code: 'wilderness',
    name: 'Wilderness',
    image: `${SET_ICONS}/wildlife.webp`,
    baseColor: 'rgb(255 152 0)',
    headerImage: `${SET_HEADERS}/wildlife.webp`,
    cardCount: 9,
    rewardsSummary: '75K GC, 12 Free SC, 45 Free Spins',
  },
  {
    code: 'stardust-realm',
    name: 'Stardust Realm',
    image: `${SET_ICONS}/fantasy.webp`,
    baseColor: 'rgb(206 147 216)',
    headerImage: `${SET_HEADERS}/fantasy.webp`,
    cardCount: 9,
    rewardsSummary: '80K GC, 12 Free SC, 48 Free Spins, 800 XP',
  },
  {
    code: 'pawsome',
    name: 'Pawsome',
    image: `${SET_ICONS}/pets.webp`,
    baseColor: 'rgb(41 182 246)',
    headerImage: `${SET_HEADERS}/pets.webp`,
    cardCount: 9,
    rewardsSummary: '85K GC',
  },
  {
    code: 'green-meadows',
    name: 'Green Meadows',
    image: `${SET_ICONS}/farm.webp`,
    baseColor: 'rgb(76 175 80)',
    headerImage: `${SET_HEADERS}/farm.webp`,
    cardCount: 9,
    rewardsSummary: '90K GC, 14 Free SC',
  },
  {
    code: 'trailblazers',
    name: 'Trailblazers',
    image: `${SET_ICONS}/wildlife.webp`,
    baseColor: 'rgb(239 108 0)',
    headerImage: `${SET_HEADERS}/wildlife.webp`,
    cardCount: 9,
    rewardsSummary: '95K GC, 15 Free SC, 57 Free Spins',
  },
  {
    code: 'arcane-critters',
    name: 'Arcane Critters',
    image: `${SET_ICONS}/fantasy.webp`,
    baseColor: 'rgb(142 36 170)',
    headerImage: `${SET_HEADERS}/fantasy.webp`,
    cardCount: 9,
    rewardsSummary: '100K GC, 16 Free SC, 60 Free Spins, 1K XP',
  },
]

export { FRONTIER_TRAIL_SETS } from './frontierTrailSets'

export const CARD_COLLECTION_CONFIGS: readonly CardCollectionConfig[] = [
  {
    code: 'frontier-trail-s4',
    name: 'Frontier Trail',
    status: 'active',
    owner: 'Collectibles',
    season: 4,
    startDate: '2026-06-01',
    endDate: '2026-07-31',
    bannerImage: '/assets/images/albums/frontier/banner.webp',
    cardBack: '/assets/images/albums/frontier/card-back.webp',
    description:
      'MegaBonanza wild-west Trail Journal season: frontier artifacts across six themed sets with play-earned Trail Packs.',
    packCodes: ['basic', 'gold', 'diamond', 'cheater', 'royal_purple'],
    modified_at: '2026-06-10T15:30:00.000Z',
    targetBrands: ['megabonanza'],
    sets: FRONTIER_TRAIL_SETS,
  },
  {
    code: 'frontier-trail-s5',
    name: 'Frontier Trail',
    status: 'draft',
    owner: 'Collectibles',
    season: 5,
    startDate: '2026-08-01',
    endDate: '2026-09-30',
    bannerImage: '/assets/images/albums/frontier/banner.webp',
    cardBack: '/assets/images/albums/frontier/card-back.webp',
    description:
      'Drafted next Trail Journal season: the trail pushes into gold-rush country. Season 4 Trail Vault packs unlock when this season opens.',
    teaser: 'The trail pushes into gold-rush country.',
    packCodes: ['basic', 'gold', 'diamond', 'cheater', 'royal_purple'],
    modified_at: '2026-06-11T02:45:00.000Z',
    targetBrands: ['megabonanza'],
    sets: FRONTIER_TRAIL_SETS,
  },
  {
    code: 'cute-animals-s3',
    name: 'Cute Animals',
    status: 'active',
    owner: 'Collectibles',
    season: 3,
    startDate: '2026-02-01',
    endDate: '2026-08-31',
    bannerImage: '/assets/images/set-icons/album-banner.webp',
    cardBack: '/assets/images/set-icons/album-banner.webp',
    description:
      'Current card-collection season used by profile, albums, packs, achievements, and reward integrations.',
    packCodes: ['basic', 'gold', 'diamond', 'cheater', 'royal_purple'],
    modified_at: '2026-06-10T13:00:00.000Z',
    sets: CURRENT_CARD_COLLECTION_SETS,
  },
  {
    code: 'summer-streak-s4',
    name: 'Summer Streak',
    status: 'draft',
    owner: 'Collectibles',
    season: 4,
    startDate: '2026-04-01',
    endDate: '2026-05-31',
    bannerImage: '/assets/images/set-icons/album-banner.webp',
    cardBack: '/assets/images/set-icons/album-banner.webp',
    description: 'Draft season showing the BO workflow for upcoming collection setup.',
    packCodes: ['basic', 'gold', 'diamond'],
    modified_at: '2026-06-11T13:00:00.000Z',
    sets: CURRENT_CARD_COLLECTION_SETS.slice(0, 8),
  },
]

export const CARD_PACK_CONFIGS: readonly CardPackConfig[] = [
  {
    code: 'basic',
    type: 'basic',
    displayName: 'Basic Pack',
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'cute-animals-s3',
    image: `${PACKS_PATH}/card-pack-basic.webp`,
    cardCount: 2,
    probabilities: { star1: 0.5, star2: 0.3, star3: 0.14, star4: 0.05, star5: 0.01 },
    guaranteedMinStar: 0,
    guaranteedNewCards: 0,
    starPrice: 15,
    rewardCode: 'collectible_pack.basic',
    description: 'Entry pack for frequent low-friction rewards.',
    modified_at: '2026-06-10T14:00:00.000Z',
  },
  {
    code: 'gold',
    type: 'gold',
    displayName: 'Gold Pack',
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'cute-animals-s3',
    image: `${PACKS_PATH}/card-pack-gold.webp`,
    cardCount: 3,
    probabilities: { star1: 0.3, star2: 0.3, star3: 0.25, star4: 0.1, star5: 0.05 },
    guaranteedMinStar: 3,
    guaranteedNewCards: 0,
    starPrice: 40,
    rewardCode: 'collectible_pack.gold',
    description: 'Mid-tier reward pack with visible rare-card upside.',
    modified_at: '2026-06-10T14:05:00.000Z',
  },
  {
    code: 'diamond',
    type: 'diamond',
    displayName: 'Diamond Pack',
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'cute-animals-s3',
    image: `${PACKS_PATH}/card-pack-diamond.webp`,
    cardCount: 5,
    probabilities: { star1: 0.2, star2: 0.25, star3: 0.25, star4: 0.2, star5: 0.1 },
    guaranteedMinStar: 4,
    guaranteedNewCards: 0,
    starPrice: 100,
    rewardCode: 'collectible_pack.diamond',
    description: 'Premium non-SC collectible reward pack for high-salience moments.',
    modified_at: '2026-06-10T14:10:00.000Z',
  },
  {
    code: 'cheater',
    type: 'cheater',
    displayName: 'Cheater Pack',
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'cute-animals-s3',
    image: `${PACKS_PATH}/card-pack-cheater.webp`,
    cardCount: 3,
    probabilities: { star1: 0.35, star2: 0.3, star3: 0.2, star4: 0.1, star5: 0.05 },
    guaranteedMinStar: 0,
    guaranteedNewCards: 1,
    starPrice: null,
    rewardCode: 'collectible_pack.cheater',
    description: 'Special reward pack guaranteeing one new card without selling progress.',
    modified_at: '2026-06-10T14:15:00.000Z',
  },
  {
    code: 'royal_purple',
    type: 'royal_purple',
    displayName: 'Royal Purple Pack',
    status: 'active',
    owner: 'Collectibles',
    collectionCode: 'cute-animals-s3',
    image: `${PACKS_PATH}/card-pack-royal-purple.webp`,
    cardCount: 5,
    probabilities: { star1: 0.15, star2: 0.2, star3: 0.25, star4: 0.25, star5: 0.15 },
    guaranteedMinStar: 5,
    guaranteedNewCards: 0,
    starPrice: null,
    rewardCode: 'collectible_pack.royal_purple',
    description: 'High-drama event pack for questline, random reward, and achievement wins.',
    modified_at: '2026-06-10T14:20:00.000Z',
  },
]

export const STAR_PACK_PRICES: Partial<Record<PackType, number>> = Object.fromEntries(
  CARD_PACK_CONFIGS.flatMap((pack) => (pack.starPrice === null ? [] : [[pack.type, pack.starPrice]])),
)

export const PACK_DEFINITIONS: Record<PackType, PackDefinition> = Object.fromEntries(
  CARD_PACK_CONFIGS.map((pack) => [
    pack.type,
    {
      type: pack.type,
      displayName: pack.displayName,
      image: pack.image,
      cardCount: pack.cardCount,
      probabilities: pack.probabilities,
      guaranteedMinStar: pack.guaranteedMinStar,
      guaranteedNewCards: pack.guaranteedNewCards,
    },
  ]),
) as Record<PackType, PackDefinition>

/** Returns whether a string is a known configured card-pack type. */
export function isPackType(value: unknown): value is PackType {
  return typeof value === 'string' && CARD_PACK_TYPE_SET.has(value)
}

/** Returns the generic (brand-agnostic) active card collection season used by the app runtime. */
export function getActiveCardCollectionConfig(): CardCollectionConfig {
  const active = CARD_COLLECTION_CONFIGS.find(
    (collection) => collection.status === 'active' && collection.targetBrands === undefined,
  )
  if (active === undefined) throw new Error('At least one generic active card collection is required.')
  return active
}

/** Returns every active card collection season (generic and brand-targeted). */
export function getActiveCardCollectionConfigs(): CardCollectionConfig[] {
  return CARD_COLLECTION_CONFIGS.filter((collection) => collection.status === 'active')
}

/** Returns active card-pack configs available for reward generation. */
export function getActiveCardPackConfigs(): CardPackConfig[] {
  return CARD_PACK_CONFIGS.filter((pack) => pack.status === 'active')
}

/** Returns active card-pack types available to random reward/quest/offer generators. */
export function getRewardCardPackTypes(): readonly PackType[] {
  return getActiveCardPackConfigs().map((pack) => pack.type)
}

/** Returns selectable card-pack options for admin/editor controls. */
export function getCardPackOptions(): CardPackOption[] {
  return getActiveCardPackConfigs().map((pack) => ({ value: pack.type, label: pack.displayName }))
}

/** Returns active card-pack types that can be bought with Stars. */
export function getStarPurchasablePackTypes(): PackType[] {
  return getActiveCardPackConfigs().flatMap((pack) => (pack.starPrice === null ? [] : [pack.type]))
}

/** Returns the first active card-pack type used as a defensive fallback. */
export function getDefaultPackType(): PackType {
  const firstActivePack = getActiveCardPackConfigs()[0]
  if (firstActivePack === undefined) throw new Error('At least one active card pack is required.')
  return firstActivePack.type
}

/** Get a pack definition by type. */
export function getPackDefinition(type: PackType): PackDefinition {
  return PACK_DEFINITIONS[type]
}

/** Formats a card-pack type for player-facing reward labels. */
export function formatCardPackLabel(packType: string | null | undefined): string {
  return isPackType(packType) ? getPackDefinition(packType).displayName : 'Card Pack'
}
