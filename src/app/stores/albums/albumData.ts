/**
 * Album Data — Constants, generators, and seed logic for the album system.
 *
 * Separated from useAlbumStore.ts to keep the store focused on state management.
 * This file is ~600 lines of pure data and stateless functions — exempt from max-lines
 * since it's a data definition file.
 */

import {
  getActiveCardCollectionConfigs,
  type CardCollectionCardConfig,
  type CardCollectionConfig,
  type CardCollectionSetConfig,
} from '@/shared/gamification/cardCollections'
import type { Album, AlbumCard, AlbumFont, AlbumReward, AlbumSet, OwnedCardEntry, RewardType } from './albumTypes'

/* ═══════════════════════════════════════════════════
   REWARD ICON MAP
   ═══════════════════════════════════════════════════ */

const REWARD_ICONS: Record<RewardType, string> = {
  gc: '/assets/images/icons/goldcoins.webp',
  sc: '/assets/images/icons/sc.webp',
  free_spins: '/assets/images/random-rewards/loyalty-wheel/button.webp',
  random_reward: '/assets/images/random-rewards/icons/icon-large-closed.webp',
  xp: '/assets/images/random-rewards/wheel/xp.webp',
}

/* ═══════════════════════════════════════════════════
   CARD IMAGE POOL (reuse existing card art)
   ═══════════════════════════════════════════════════ */

const CARDS_BASE = '/assets/images/cards/sets'

const ALL_CARD_IMAGES = [
  /* pets */
  `${CARDS_BASE}/pets/card-hamster.webp`,
  `${CARDS_BASE}/pets/card-goldfish.webp`,
  `${CARDS_BASE}/pets/card-turtle.webp`,
  `${CARDS_BASE}/pets/card-kitten.webp`,
  `${CARDS_BASE}/pets/card-bunny.webp`,
  `${CARDS_BASE}/pets/card-puppy.webp`,
  `${CARDS_BASE}/pets/card-parrot.webp`,
  `${CARDS_BASE}/pets/card-ferret.webp`,
  `${CARDS_BASE}/pets/card-sugar-glider.webp`,
  /* farm */
  `${CARDS_BASE}/farm/card-chick.webp`,
  `${CARDS_BASE}/farm/card-duckling.webp`,
  `${CARDS_BASE}/farm/card-piglet.webp`,
  `${CARDS_BASE}/farm/card-lamb.webp`,
  `${CARDS_BASE}/farm/card-calf.webp`,
  `${CARDS_BASE}/farm/card-foal.webp`,
  `${CARDS_BASE}/farm/card-goat-kid.webp`,
  `${CARDS_BASE}/farm/card-alpaca.webp`,
  `${CARDS_BASE}/farm/card-peacock.webp`,
  /* wildlife */
  `${CARDS_BASE}/wildlife/card-squirrel.webp`,
  `${CARDS_BASE}/wildlife/card-hedgehog.webp`,
  `${CARDS_BASE}/wildlife/card-raccoon.webp`,
  `${CARDS_BASE}/wildlife/card-fox-cub.webp`,
  `${CARDS_BASE}/wildlife/card-owl.webp`,
  `${CARDS_BASE}/wildlife/card-bear-cub.webp`,
  `${CARDS_BASE}/wildlife/card-deer-fawn.webp`,
  `${CARDS_BASE}/wildlife/card-red-panda.webp`,
  `${CARDS_BASE}/wildlife/card-snow-leopard.webp`,
  /* fantasy */
  `${CARDS_BASE}/fantasy/card-fairy-bunny.webp`,
  `${CARDS_BASE}/fantasy/card-slime-pet.webp`,
  `${CARDS_BASE}/fantasy/card-crystal-snail.webp`,
  `${CARDS_BASE}/fantasy/card-moon-cat.webp`,
  `${CARDS_BASE}/fantasy/card-ember-fox.webp`,
  `${CARDS_BASE}/fantasy/card-griffin-chick.webp`,
  `${CARDS_BASE}/fantasy/card-kitsune.webp`,
  `${CARDS_BASE}/fantasy/card-dragon-pet.webp`,
  `${CARDS_BASE}/fantasy/card-unicorn.webp`,
]

/* ═══════════════════════════════════════════════════
   CARD NAME POOL
   ═══════════════════════════════════════════════════ */

// prettier-ignore
const CARD_NAMES = [
  'Nibbles', 'Bubbles', 'Shelly', 'Whiskers', 'Clover', 'Biscuit', 'Captain', 'Bandit', 'Glider',
  'Peep', 'Puddle', 'Truffles', 'Woolly', 'Buttercup', 'Gallop', 'Billy', 'Marshmallow', 'Majesty',
  'Acorn', 'Bristle', 'Rascal', 'Rusty', 'Hoot', 'Honey', 'Bambi', 'Blossom', 'Frost',
  'Sparkle', 'Gloop', 'Swirl', 'Luna', 'Blaze', 'Talon', 'Kitsune', 'Ember', 'Stardust',
  'Pip', 'Snowy', 'Maple', 'Cricket', 'Dash', 'Sunny', 'Mochi', 'Pepper', 'Ziggy',
  'Pebble', 'Ginger', 'Coco', 'Felix', 'Scout', 'Misty', 'Shadow', 'Nugget', 'Toffee',
  'Maple', 'Storm', 'Willow', 'Atlas', 'Sage', 'Hazel', 'River', 'Cloud', 'Petal',
  'Fern', 'Dusk', 'Flame', 'Ivory', 'Jasper', 'Onyx', 'Ruby', 'Sapphire', 'Topaz',
  'Coral', 'Echo', 'Flint', 'Haven', 'Jade', 'Lark', 'Moss', 'Nova', 'Opal',
  'Quill', 'Reed', 'Sky', 'Thorn', 'Vale', 'Wren', 'Zephyr', 'Ash', 'Brook',
  'Cedar', 'Dove', 'Elm', 'Fox', 'Grove', 'Heath', 'Iris', 'Jay', 'Kit',
  'Lily', 'Mink', 'Nyx', 'Ore', 'Pine', 'Quest', 'Rose', 'Silk', 'Tide',
  'Umber', 'Vine', 'Wave', 'Yarrow', 'Zinnia', 'Alder', 'Birch', 'Clay', 'Dewdrop',
  'Ember', 'Feather', 'Glacier', 'Honey', 'Indigo', 'Juniper', 'Kelp', 'Lotus', 'Meadow',
  'Nettle', 'Olive', 'Prairie', 'Quartz', 'Rain', 'Sparrow', 'Thistle', 'Urchin', 'Violet',
  'Whisper', 'Xylo', 'Yarrow', 'Zenith', 'Amber', 'Basil', 'Clove', 'Dew', 'Ether',
  'Flicker', 'Gale', 'Holly', 'Ivy', 'Jewel', 'Koi', 'Lantern', 'Marble', 'Nectar',
  'Orchid', 'Prism', 'Quill', 'Ripple', 'Sable', 'Terra', 'Umbra', 'Velvet', 'Wraith',
  'Xeris', 'Yew', 'Zest', 'Aura', 'Bliss', 'Charm', 'Dream', 'Epoch', 'Fauna',
  'Glint', 'Haze', 'Isle', 'Jubilee', 'Kismet', 'Lumen', 'Mirage', 'Nimbus', 'Oracle',
]

/* ═══════════════════════════════════════════════════
   RARITY DISTRIBUTION (per 9-card set)
   ═══════════════════════════════════════════════════ */

const SET_RARITIES: (1 | 2 | 3 | 4 | 5)[] = [1, 1, 1, 2, 2, 3, 3, 4, 5]

/* ═══════════════════════════════════════════════════
   SET ICON & COLOR DEFINITIONS (20 unique sets)
   ═══════════════════════════════════════════════════ */

interface SetDef {
  name: string
  image: string
  baseColor: string
  headerImage: string
  /** Explicit collectible list in rarity-pattern order; overrides the generated pools. */
  cards?: readonly CardCollectionCardConfig[]
}

const SET_HEADERS = '/assets/images/set-headers'

const ACTIVE_COLLECTION_CONFIGS = getActiveCardCollectionConfigs()

function toSetDef(set: CardCollectionSetConfig): SetDef {
  return {
    name: set.name,
    image: set.image,
    baseColor: set.baseColor,
    headerImage: set.headerImage,
    cards: set.cards,
  }
}

/* ═══════════════════════════════════════════════════
   MOCK DATA GENERATORS
   ═══════════════════════════════════════════════════ */

function generateCards(
  setId: string,
  setIndex: number,
  explicitCards?: readonly CardCollectionCardConfig[],
): AlbumCard[] {
  return SET_RARITIES.map((rarity, cardIdx) => {
    const globalIdx = setIndex * 9 + cardIdx
    const explicit = explicitCards?.[cardIdx]
    return {
      id: `${setId}-card-${String(cardIdx)}`,
      setId,
      name: explicit?.name ?? CARD_NAMES[globalIdx % CARD_NAMES.length] ?? 'Unknown',
      rarity,
      frontImage: explicit?.image ?? ALL_CARD_IMAGES[globalIdx % ALL_CARD_IMAGES.length] ?? '',
    }
  })
}

function generateSetRewards(setIndex: number): AlbumReward[] {
  const rewardPool: AlbumReward[] = [
    { type: 'gc', amount: (setIndex + 1) * 5_000, label: 'GC', icon: REWARD_ICONS.gc },
    {
      type: 'sc',
      amount: Math.max(1, Math.floor((setIndex + 1) * 0.8)),
      label: 'Free SC',
      icon: REWARD_ICONS.sc,
    },
    { type: 'free_spins', amount: (setIndex + 1) * 3, label: 'Free Spins', icon: REWARD_ICONS.free_spins },
    { type: 'xp', amount: (setIndex + 1) * 50, label: 'XP', icon: REWARD_ICONS.xp },
  ]
  const count = (setIndex % 4) + 1
  return rewardPool.slice(0, count)
}

function generateAlbumSets(albumId: string, setDefs: SetDef[]): AlbumSet[] {
  return setDefs.map((def, i) => {
    const setId = `${albumId}-set-${String(i)}`
    return {
      id: setId,
      albumId,
      name: def.name,
      image: def.image,
      baseColor: def.baseColor,
      headerImage: def.headerImage,
      cards: generateCards(setId, i, def.cards),
      rewards: generateSetRewards(i),
    }
  })
}

/* ═══════════════════════════════════════════════════
   ALBUM BUILDER
   ═══════════════════════════════════════════════════ */

/**
 * Provides the build Albums runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function buildAlbums(): Album[] {
  return [buildSeasonOneAlbum(), buildSeasonTwoAlbum(), ...ACTIVE_COLLECTION_CONFIGS.map(buildAlbumFromConfig)]
}

/** Per-collection custom display fonts (keyed by collection code). */
const COLLECTION_FONTS: Partial<Record<string, AlbumFont>> = {
  'cute-animals-s3': {
    family: 'Permanent Marker',
    src: '/assets/fonts/PermanentMarker-Regular.woff2',
  },
  'frontier-trail-s4': {
    family: 'Rye',
    src: '/assets/fonts/Rye-Regular.woff2',
  },
}

function buildSeasonOneAlbum(): Album {
  const S1_ICONS = '/assets/images/albums/s1'
  const s1SetDefs: SetDef[] = [
    'Ocean Depths',
    'Coral Reef',
    'Tidal Pool',
    'Deep Blue',
    'Shipwreck',
    'Pirate Cove',
    'Mermaid Lagoon',
    'Kraken Bay',
    'Seahorse Cove',
    'Pearl Grotto',
    'Whale Song',
    'Dolphin Dance',
    'Surf Break',
    'Anchor Point',
    'Lighthouse',
  ].map((name, i) => ({
    name,
    image: i % 2 === 0 ? `${S1_ICONS}/dolphin.webp` : `${S1_ICONS}/octopus.webp`,
    baseColor:
      [
        'rgb(64 224 208)',
        'rgb(255 107 138)',
        'rgb(30 58 95)',
        'rgb(100 200 255)',
        'rgb(244 211 94)',
        'rgb(255 140 66)',
        'rgb(180 100 220)',
        'rgb(64 180 160)',
        'rgb(255 160 180)',
        'rgb(80 160 220)',
        'rgb(50 180 200)',
        'rgb(255 120 100)',
        'rgb(100 220 180)',
        'rgb(200 160 80)',
        'rgb(120 200 240)',
      ][i] ?? 'rgb(128 128 128)',
    headerImage: `${SET_HEADERS}/ocean.webp`,
  }))

  return {
    id: 'album-s1',
    name: 'Ocean Adventures',
    season: 1,
    bannerImage: `${S1_ICONS}/banner.webp`,
    cardBack: `${S1_ICONS}/card-back.webp`,
    status: 'completed',
    startDate: '2025-09-01',
    endDate: '2025-10-31',
    sets: generateAlbumSets('album-s1', s1SetDefs),
    rewards: [
      { type: 'gc', amount: 100_000, label: 'GC', icon: REWARD_ICONS.gc },
      { type: 'sc', amount: 10, label: 'Free SC', icon: REWARD_ICONS.sc },
    ],
  }
}

function buildSeasonTwoAlbum(): Album {
  const S2_ICONS = '/assets/images/albums/s2'
  const s2SetDefs: SetDef[] = [
    'Dragon Keep',
    'Fairy Glen',
    'Goblin Market',
    'Elf Woods',
    'Wizard Tower',
    'Troll Bridge',
    'Griffin Nest',
    'Phoenix Rise',
    'Unicorn Glade',
    'Imp Hollow',
    'Sorcerer Den',
    'Knight Hall',
    'Castle Moat',
    'Dungeon Deep',
    'Magic Spring',
    'Crystal Cave',
    'Shadow Realm',
    'Starlight Peak',
  ].map((name, i) => ({
    name,
    image: i % 2 === 0 ? `${S2_ICONS}/dragon.webp` : `${S2_ICONS}/fairy.webp`,
    baseColor:
      [
        'rgb(74 26 107)',
        'rgb(255 105 180)',
        'rgb(46 204 113)',
        'rgb(100 180 80)',
        'rgb(255 215 0)',
        'rgb(140 100 60)',
        'rgb(200 120 50)',
        'rgb(255 69 0)',
        'rgb(200 160 255)',
        'rgb(160 80 80)',
        'rgb(100 60 160)',
        'rgb(180 180 200)',
        'rgb(80 120 160)',
        'rgb(60 80 100)',
        'rgb(120 220 180)',
        'rgb(160 200 255)',
        'rgb(80 60 100)',
        'rgb(200 180 120)',
      ][i] ?? 'rgb(128 128 128)',
    headerImage: `${SET_HEADERS}/fantasy-kingdom.webp`,
  }))

  return {
    id: 'album-s2',
    name: 'Fantasy Kingdom',
    season: 2,
    bannerImage: `${S2_ICONS}/banner.webp`,
    cardBack: `${S2_ICONS}/card-back.webp`,
    status: 'expired',
    startDate: '2025-11-01',
    endDate: '2025-12-31',
    sets: generateAlbumSets('album-s2', s2SetDefs),
    rewards: [
      { type: 'gc', amount: 150_000, label: 'GC', icon: REWARD_ICONS.gc },
      { type: 'free_spins', amount: 50, label: 'Free Spins', icon: REWARD_ICONS.free_spins },
      { type: 'sc', amount: 15, label: 'Free SC', icon: REWARD_ICONS.sc },
    ],
  }
}

/**
 * Builds a runtime Album from an authored collection config. Exported for the
 * demo harness's "start next season" trigger, which simulates the BO act of
 * activating a drafted season through the exact path `buildAlbums` uses.
 *
 * @param config - Authored collection config.
 * @returns Album in `active` status with generated sets and standard rewards.
 */
export function buildAlbumFromConfig(config: CardCollectionConfig): Album {
  const albumId = `album-${config.code}`
  return {
    id: albumId,
    name: config.name,
    season: config.season,
    bannerImage: config.bannerImage,
    cardBack: config.cardBack,
    status: 'active',
    startDate: config.startDate,
    endDate: config.endDate,
    sets: generateAlbumSets(albumId, config.sets.map(toSetDef)),
    rewards: [
      { type: 'gc', amount: 250_000, label: 'GC', icon: REWARD_ICONS.gc },
      { type: 'free_spins', amount: 120, label: 'Free Spins', icon: REWARD_ICONS.free_spins },
      { type: 'sc', amount: 25, label: 'Free SC', icon: REWARD_ICONS.sc },
    ],
    customFont: COLLECTION_FONTS[config.code],
    targetBrands: config.targetBrands,
  }
}

/* ═══════════════════════════════════════════════════
   INITIAL OWNERSHIP STATE
   ═══════════════════════════════════════════════════ */

function getActiveAlbumCardOwnership(setIdx: number, cardIdx: number): number {
  if (setIdx === 0 || setIdx === 6) return 1 + (cardIdx % 3)
  if (setIdx === 3 || setIdx === 7 || setIdx === 11 || setIdx === 15 || setIdx === 19) return 0

  const progressMap: Partial<Record<number, number[]>> = {
    1: [2, 1, 3, 1, 1, 1, 0, 0, 0],
    2: [1, 0, 0, 0, 0, 0, 0, 0, 0],
    4: [2, 1, 1, 2, 1, 0, 0, 0, 0],
    5: [1, 1, 0, 0, 0, 0, 0, 0, 0],
    8: [1, 2, 1, 1, 0, 0, 0, 0, 0],
    9: [1, 0, 0, 0, 0, 0, 0, 0, 0],
    10: [1, 1, 1, 1, 1, 1, 1, 0, 0],
    12: [1, 1, 0, 0, 0, 0, 0, 0, 0],
    13: [1, 1, 1, 0, 0, 0, 0, 0, 0],
    14: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    16: [1, 0, 0, 0, 0, 0, 0, 0, 0],
    17: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    18: [1, 1, 1, 1, 1, 0, 0, 0, 0],
  }

  const pattern = progressMap[setIdx]
  if (!pattern) return 0
  return pattern[cardIdx] ?? 0
}

/**
 * Provides the seed Owned Cards runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function seedOwnedCards(albums: Album[]): Map<string, OwnedCardEntry> {
  const owned = new Map<string, OwnedCardEntry>()

  for (const album of albums) {
    seedAlbumCards(owned, album)
  }

  return owned
}

function seedAlbumCards(owned: Map<string, OwnedCardEntry>, album: Album): void {
  album.sets.forEach((set, setIdx) => {
    set.cards.forEach((card, cardIdx) => {
      const count = getSeedCardCount(album, setIdx, cardIdx)
      if (count > 0) {
        owned.set(card.id, { cardId: card.id, count, isNew: false })
      }
    })
  })
}

/**
 * Frontier Trail demo seed: set 0 complete (claim ready), set 1 one-away,
 * sets 2/5 sparse, set 3 empty, set 4 mid-progress.
 */
const FRONTIER_PROGRESS: Partial<Record<number, number[]>> = {
  0: [1, 2, 1, 1, 3, 1, 2, 1, 1],
  1: [1, 1, 1, 1, 1, 1, 1, 1, 0],
  2: [1, 0, 0, 1, 0, 0, 0, 0, 0],
  4: [1, 1, 2, 1, 1, 0, 0, 0, 0],
  5: [1, 0, 0, 0, 0, 0, 0, 0, 0],
}

function getFrontierCardOwnership(setIdx: number, cardIdx: number): number {
  return FRONTIER_PROGRESS[setIdx]?.[cardIdx] ?? 0
}

function stableUnitNoise(seed: string): number {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) / 0x100000000
}

function stableInt(seed: string, min: number, max: number): number {
  return min + Math.floor(stableUnitNoise(seed) * (max - min + 1))
}

function getSeedCardCount(album: Album, setIdx: number, cardIdx: number): number {
  if (album.status === 'completed') {
    return stableInt(`${album.id}:${String(setIdx)}:${String(cardIdx)}:completed`, 1, 3)
  }
  if (album.status === 'expired') {
    const seed = `${album.id}:${String(setIdx)}:${String(cardIdx)}:expired`
    return stableUnitNoise(seed) < 0.6 ? stableInt(`${seed}:count`, 1, 2) : 0
  }
  if (album.id === 'album-frontier-trail-s4') {
    return getFrontierCardOwnership(setIdx, cardIdx)
  }
  return getActiveAlbumCardOwnership(setIdx, cardIdx)
}
