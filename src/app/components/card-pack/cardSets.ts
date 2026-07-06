/**
 * Card Set Definitions
 *
 * 4 themed sets of 9 cards each, with weighted random draw logic.
 * Migrated from animations project.
 */

import {
  cardPackHamsterImage,
  cardPackKittenImage,
  cardPackPuppyImage,
  cardPackDragonPetImage,
  cardPackUnicornImage,
  cardPackGoldfishImage,
  cardPackTurtleImage,
  cardPackBunnyImage,
  cardPackParrotImage,
  cardPackFerretImage,
  cardPackSugarGliderImage,
  cardPackChickImage,
  cardPackDucklingImage,
  cardPackPigletImage,
  cardPackLambImage,
  cardPackCalfImage,
  cardPackFoalImage,
  cardPackGoatKidImage,
  cardPackAlpacaImage,
  cardPackPeacockImage,
  cardPackSquirrelImage,
  cardPackHedgehogImage,
  cardPackRaccoonImage,
  cardPackFoxCubImage,
  cardPackOwlImage,
  cardPackBearCubImage,
  cardPackDeerFawnImage,
  cardPackRedPandaImage,
  cardPackSnowLeopardImage,
  cardPackFairyBunnyImage,
  cardPackSlimePetImage,
  cardPackCrystalSnailImage,
  cardPackMoonCatImage,
  cardPackEmberFoxImage,
  cardPackGriffinChickImage,
  cardPackKitsuneImage,
} from './cardImages'

import type { CardData } from './CardPackParts'

type RngFunction = () => number

/* ─── Card Set Definition ─── */

export type CardSet = {
  id: string
  name: string
  baseColor: string
  baseGlow: string
  cards: CardData[]
}

/* ─── Base colors per set ─── */

const SET_COLORS = {
  pets: {
    base: 'var(--color-info)',
    glow: 'color-mix(in oklch, var(--color-info) 50%, transparent)',
  },
  farm: {
    base: 'var(--color-success)',
    glow: 'color-mix(in oklch, var(--color-success) 50%, transparent)',
  },
  wildlife: {
    base: 'var(--color-warning)',
    glow: 'color-mix(in oklch, var(--color-warning) 50%, transparent)',
  },
  fantasy: {
    base: 'color-mix(in oklch, var(--color-info) 55%, var(--color-pink-400))',
    glow: 'color-mix(in oklch, var(--color-pink-400) 50%, transparent)',
  },
} as const

/* ─── Card Sets ─── */

let nextId = 0
function card(name: string, rarity: 1 | 2 | 3 | 4 | 5, frontImage: string, setId: string): CardData {
  return { id: nextId++, name, rarity, frontImage, setId }
}

export const CARD_SETS: CardSet[] = [
  {
    id: 'pets',
    name: 'Cute Pets',
    baseColor: SET_COLORS.pets.base,
    baseGlow: SET_COLORS.pets.glow,
    cards: [
      card('Nibbles', 1, cardPackHamsterImage, 'pets'),
      card('Bubbles', 1, cardPackGoldfishImage, 'pets'),
      card('Shelly', 1, cardPackTurtleImage, 'pets'),
      card('Whiskers', 2, cardPackKittenImage, 'pets'),
      card('Clover', 2, cardPackBunnyImage, 'pets'),
      card('Biscuit', 3, cardPackPuppyImage, 'pets'),
      card('Captain', 3, cardPackParrotImage, 'pets'),
      card('Bandit', 4, cardPackFerretImage, 'pets'),
      card('Glider', 5, cardPackSugarGliderImage, 'pets'),
    ],
  },
  {
    id: 'farm',
    name: 'Cute Farm Animals',
    baseColor: SET_COLORS.farm.base,
    baseGlow: SET_COLORS.farm.glow,
    cards: [
      card('Peep', 1, cardPackChickImage, 'farm'),
      card('Puddle', 1, cardPackDucklingImage, 'farm'),
      card('Truffles', 1, cardPackPigletImage, 'farm'),
      card('Woolly', 2, cardPackLambImage, 'farm'),
      card('Buttercup', 2, cardPackCalfImage, 'farm'),
      card('Gallop', 3, cardPackFoalImage, 'farm'),
      card('Billy', 3, cardPackGoatKidImage, 'farm'),
      card('Marshmallow', 4, cardPackAlpacaImage, 'farm'),
      card('Majesty', 5, cardPackPeacockImage, 'farm'),
    ],
  },
  {
    id: 'wildlife',
    name: 'Cute Wildlife',
    baseColor: SET_COLORS.wildlife.base,
    baseGlow: SET_COLORS.wildlife.glow,
    cards: [
      card('Acorn', 1, cardPackSquirrelImage, 'wildlife'),
      card('Bristle', 1, cardPackHedgehogImage, 'wildlife'),
      card('Rascal', 1, cardPackRaccoonImage, 'wildlife'),
      card('Rusty', 2, cardPackFoxCubImage, 'wildlife'),
      card('Hoot', 2, cardPackOwlImage, 'wildlife'),
      card('Honey', 3, cardPackBearCubImage, 'wildlife'),
      card('Bambi', 3, cardPackDeerFawnImage, 'wildlife'),
      card('Blossom', 4, cardPackRedPandaImage, 'wildlife'),
      card('Frost', 5, cardPackSnowLeopardImage, 'wildlife'),
    ],
  },
  {
    id: 'fantasy',
    name: 'Cute Fantasy',
    baseColor: SET_COLORS.fantasy.base,
    baseGlow: SET_COLORS.fantasy.glow,
    cards: [
      card('Sparkle', 1, cardPackFairyBunnyImage, 'fantasy'),
      card('Gloop', 1, cardPackSlimePetImage, 'fantasy'),
      card('Swirl', 1, cardPackCrystalSnailImage, 'fantasy'),
      card('Luna', 2, cardPackMoonCatImage, 'fantasy'),
      card('Blaze', 2, cardPackEmberFoxImage, 'fantasy'),
      card('Talon', 3, cardPackGriffinChickImage, 'fantasy'),
      card('Kitsune', 3, cardPackKitsuneImage, 'fantasy'),
      card('Ember', 4, cardPackDragonPetImage, 'fantasy'),
      card('Stardust', 5, cardPackUnicornImage, 'fantasy'),
    ],
  },
]

/* ─── All card images (for preloading) ─── */

export const ALL_CARD_IMAGES = CARD_SETS.flatMap((set) => set.cards.map((c) => c.frontImage))

/* ─── Set lookup ─── */

const setMap = new Map(CARD_SETS.map((s) => [s.id, s]))

/**
 * Provides the get Card Set runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getCardSet(setId: string): CardSet | undefined {
  return setMap.get(setId)
}

/* ─── Weighted random draw ─── */

/** Configuration for the draw algorithm, derived from pack definitions */
export interface DrawConfig {
  /** Star probability distribution (must sum to 1.0) */
  probabilities?: { star1: number; star2: number; star3: number; star4: number; star5: number }
  /** At least one card will have this minimum star rating (0 = no guarantee) */
  guaranteedMinStar?: number
  /** Number of cards marked as isNew (default 1) */
  guaranteedNewCards?: number
}

/** Fallback weights when no pack config is provided */
const DEFAULT_WEIGHTS: Record<number, number> = {
  1: 0.4,
  2: 0.25,
  3: 0.2,
  4: 0.1,
  5: 0.05,
}

const CARDS_BY_RARITY: Partial<Record<number, CardData[]>> = {}
for (const set of CARD_SETS) {
  for (const c of set.cards) {
    ;(CARDS_BY_RARITY[c.rarity] ??= []).push(c)
  }
}

function pickRarityFromWeights(weights: Record<number, number>, rng: RngFunction): number {
  const roll = rng()
  let cumulative = 0
  for (const [rarity, weight] of Object.entries(weights)) {
    cumulative += weight
    if (roll < cumulative) return Number(rarity)
  }
  return 1
}

function toWeights(probs: NonNullable<DrawConfig['probabilities']>): Record<number, number> {
  return { 1: probs.star1, 2: probs.star2, 3: probs.star3, 4: probs.star4, 5: probs.star5 }
}

/**
 * Draw N random cards using pack configuration.
 *
 * - Uses pack probability table (or default weights if none)
 * - Enforces guaranteedMinStar: replaces lowest card if no card meets minimum
 * - Marks guaranteedNewCards cards as isNew (default 1)
 * - Sorts by rarity ascending
 */
export function drawCards(count: number, config?: DrawConfig, rng: RngFunction = Math.random): CardData[] {
  const weights = config?.probabilities ? toWeights(config.probabilities) : DEFAULT_WEIGHTS
  const minStar = config?.guaranteedMinStar ?? 0
  const newCount = Math.max(config?.guaranteedNewCards ?? 1, 1)
  const drawn = drawRandomCards(count, weights, rng)

  enforceGuaranteedMinStar(drawn, minStar, rng)
  drawn.sort((a, b) => a.rarity - b.rarity)
  markRandomCardsAsNew(drawn, newCount, rng)

  return drawn
}

function drawRandomCards(count: number, weights: Record<number, number>, rng: RngFunction): CardData[] {
  const drawn: CardData[] = []
  for (let i = 0; i < count; i++) {
    const rarity = pickRarityFromWeights(weights, rng)
    const pool = CARDS_BY_RARITY[rarity]
    if (pool && pool.length > 0) {
      const card = pool[randomIndex(pool.length, rng)]
      if (card) drawn.push({ ...card })
    }
  }
  return drawn
}

function enforceGuaranteedMinStar(drawn: CardData[], minStar: number, rng: RngFunction): void {
  if (minStar > 0 && drawn.length > 0 && !drawn.some((c) => c.rarity >= minStar)) {
    const eligiblePool = Object.entries(CARDS_BY_RARITY)
      .filter(([r]) => Number(r) >= minStar)
      .flatMap(([, cards]) => cards)

    if (eligiblePool.length > 0) {
      const lowestIdx = drawn.reduce((mi, c, i) => (c.rarity < (drawn[mi]?.rarity ?? Infinity) ? i : mi), 0)
      const pick = eligiblePool[randomIndex(eligiblePool.length, rng)]
      if (pick != null) drawn[lowestIdx] = { ...pick }
    }
  }
}

function markRandomCardsAsNew(drawn: CardData[], newCount: number, rng: RngFunction): void {
  const actualNew = Math.min(newCount, drawn.length)
  const indices = shuffledIndices(drawn.length, rng)
  for (let i = 0; i < actualNew; i++) {
    const idx = indices[i]
    if (idx != null && drawn[idx]) {
      drawn[idx] = { ...drawn[idx], isNew: true }
    }
  }
}

function shuffledIndices(length: number, rng: RngFunction): number[] {
  const indices = Array.from({ length }, (_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, rng)
    const a = indices[i]
    const b = indices[j]
    if (a != null && b != null) {
      indices[i] = b
      indices[j] = a
    }
  }
  return indices
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}
