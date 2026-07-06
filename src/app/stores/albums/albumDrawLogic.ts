import type { Album, AlbumCard, OwnedCardEntry, PackDrawConfig } from './albumTypes'

const DEFAULT_WEIGHTS: Record<number, number> = { 1: 0.4, 2: 0.25, 3: 0.2, 4: 0.1, 5: 0.05 }
type RngFunction = () => number

/**
 * Draws cards from an album using pack rarity and guarantee configuration.
 *
 * @returns Drawn album cards sorted by rarity.
 */
export function drawCardsFromAlbum(
  album: Album,
  count: number,
  ownedCards?: Map<string, OwnedCardEntry>,
  config?: PackDrawConfig,
  rng: RngFunction = Math.random,
): AlbumCard[] {
  const cardsByRarity = groupCardsByRarity(album)
  const weights = config?.probabilities ? toWeights(config.probabilities) : DEFAULT_WEIGHTS
  const drawn = drawWeightedCards(cardsByRarity, weights, count, makeCardWeigher(ownedCards, config), rng)

  enforceGuaranteedMinStar(drawn, cardsByRarity, config?.guaranteedMinStar ?? 0, rng)
  enforceGuaranteedNewCards(drawn, album, ownedCards, config?.guaranteedNewCards ?? 0, rng)

  return drawn.sort((a, b) => a.rarity - b.rarity)
}

/**
 * Builds the per-card weight function for in-pool picks. Without a spotlight
 * config every card weighs 1 (uniform — existing behavior). With a spotlight,
 * unowned cards of the spotlight set weigh `spotlightFactor`, making them
 * factor-times as likely card-for-card within their rarity pool — exactly
 * what the player-facing promo copy claims.
 */
function makeCardWeigher(
  ownedCards: Map<string, OwnedCardEntry> | undefined,
  config: PackDrawConfig | undefined,
): (card: AlbumCard) => number {
  const setCode = config?.spotlightSetCode
  const factor = config?.spotlightFactor ?? 1
  if (setCode === undefined || factor <= 1) return () => 1
  return (card) => (card.setId === setCode && !ownedCards?.has(card.id) ? factor : 1)
}

/**
 * Picks an index from a weight array using a 0..1 roll. Exported for
 * deterministic unit testing of the spotlight bias.
 *
 * @param cardWeights - Per-candidate positive weights.
 * @param roll - Uniform random number in [0, 1).
 * @returns Chosen index (last index as numeric-safety fallback).
 */
export function pickWeightedIndex(cardWeights: readonly number[], roll: number): number {
  const total = cardWeights.reduce((sum, w) => sum + w, 0)
  let cumulative = 0
  for (let i = 0; i < cardWeights.length; i++) {
    cumulative += (cardWeights[i] ?? 0) / total
    if (roll < cumulative) return i
  }
  return cardWeights.length - 1
}

function groupCardsByRarity(album: Album): Partial<Record<number, AlbumCard[]>> {
  const cardsByRarity: Partial<Record<number, AlbumCard[]>> = {}
  album.sets.forEach((set) => {
    set.cards.forEach((card) => {
      ;(cardsByRarity[card.rarity] ??= []).push(card)
    })
  })
  return cardsByRarity
}

function drawWeightedCards(
  cardsByRarity: Partial<Record<number, AlbumCard[]>>,
  weights: Record<number, number>,
  count: number,
  cardWeight: (card: AlbumCard) => number,
  rng: RngFunction,
): AlbumCard[] {
  const drawn: AlbumCard[] = []
  for (let i = 0; i < count; i++) {
    const rarity = pickRarityFromWeights(weights, rng)
    const pool = cardsByRarity[rarity]
    if (!pool || pool.length === 0) continue
    const pick = pool[pickWeightedIndex(pool.map(cardWeight), rng())]
    if (pick) drawn.push(pick)
  }
  return drawn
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

function toWeights(probs: NonNullable<PackDrawConfig['probabilities']>): Record<number, number> {
  return { 1: probs.star1, 2: probs.star2, 3: probs.star3, 4: probs.star4, 5: probs.star5 }
}

function enforceGuaranteedMinStar(
  drawn: AlbumCard[],
  cardsByRarity: Partial<Record<number, AlbumCard[]>>,
  minStar: number,
  rng: RngFunction,
): void {
  if (minStar <= 0 || drawn.length === 0 || drawn.some((c) => c.rarity >= minStar)) return

  const eligiblePool = Object.entries(cardsByRarity)
    .filter(([rarity]) => Number(rarity) >= minStar)
    .flatMap(([, cards]) => cards)
  const lowestIdx = drawn.reduce((minIndex, card, index) => {
    return card.rarity < (drawn[minIndex]?.rarity ?? Infinity) ? index : minIndex
  }, 0)
  const pick = eligiblePool[Math.floor(rng() * eligiblePool.length)]
  if (pick) drawn[lowestIdx] = pick
}

function enforceGuaranteedNewCards(
  drawn: AlbumCard[],
  album: Album,
  ownedCards: Map<string, OwnedCardEntry> | undefined,
  newCardTarget: number,
  rng: RngFunction,
): void {
  if (newCardTarget <= 0 || !ownedCards) return

  const needed = newCardTarget - drawn.filter((c) => !ownedCards.has(c.id)).length
  if (needed <= 0) return

  const allUnowned = getUnownedCards(album, ownedCards)
  const dupIndices = drawn.map((c, i) => (ownedCards.has(c.id) ? i : -1)).filter((i) => i >= 0)
  replaceDuplicatesWithUnowned(drawn, dupIndices, allUnowned, needed, rng)
}

function getUnownedCards(album: Album, ownedCards: Map<string, OwnedCardEntry>): AlbumCard[] {
  return album.sets.flatMap((set) => {
    return set.cards.filter((card) => !ownedCards.has(card.id))
  })
}

function replaceDuplicatesWithUnowned(
  drawn: AlbumCard[],
  dupIndices: number[],
  allUnowned: AlbumCard[],
  needed: number,
  rng: RngFunction,
): void {
  const toReplace = Math.min(needed, dupIndices.length, allUnowned.length)
  for (let i = 0; i < toReplace; i++) {
    const dupIdx = dupIndices[i]
    if (dupIdx === undefined) continue

    const pick = Math.floor(rng() * allUnowned.length)
    const replacement = allUnowned[pick]
    if (replacement === undefined) continue

    drawn[dupIdx] = replacement
    allUnowned.splice(pick, 1)
  }
}
