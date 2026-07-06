import type { CardPackConfig, CardRarity, RevealedCard } from '@/app/types/shopNew'

type RngFunction = () => number

const CARD_NAMES: Record<CardRarity, string[]> = {
  common: ['Bronze Shield', 'Stone Golem', 'Iron Key', 'Copper Ring', 'Clay Pot'],
  rare: ['Silver Dragon', 'Crystal Orb', 'Sapphire Crown', 'Frost Blade', 'Moon Amulet'],
  epic: ['Golden Phoenix', 'Amethyst Staff', 'Shadow Cloak', 'Storm Hammer', 'Void Gate'],
  legendary: ['Diamond Titan', 'Eternal Flame', 'World Serpent', 'Star Forge', 'Chaos Crown'],
}

const RARITIES: CardRarity[] = ['common', 'rare', 'epic', 'legendary']

export const RARITY_COLOR_TOKENS: Record<CardRarity, string> = {
  common: 'var(--shop-new-rarity-common-color)',
  rare: 'var(--shop-new-rarity-rare-color)',
  epic: 'var(--shop-new-rarity-epic-color)',
  legendary: 'var(--shop-new-rarity-legendary-color)',
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}

function drawName(rarity: CardRarity, used: Set<string>, rng: RngFunction): string {
  const fresh = CARD_NAMES[rarity].filter((name) => !used.has(name))
  const pool = fresh.length > 0 ? fresh : CARD_NAMES[rarity]
  const name = pool[randomIndex(pool.length, rng)] ?? 'Unknown Card'
  used.add(name)
  return name
}

function drawNonGuaranteedRarity(guaranteedRarity: CardRarity, rng: RngFunction): CardRarity {
  const maxIndex = RARITIES.indexOf(guaranteedRarity)
  return RARITIES[Math.min(randomIndex(3, rng), maxIndex)] ?? 'common'
}

function generateCardsForPack(
  pack: CardPackConfig,
  packIndex: number,
  usedNames: Set<string>,
  rng: RngFunction,
): RevealedCard[] {
  const guaranteedIndex = randomIndex(pack.cardCount, rng)

  return Array.from({ length: pack.cardCount }, (_, cardIndex) => {
    const rarity =
      cardIndex === guaranteedIndex ? pack.guaranteedRarity : drawNonGuaranteedRarity(pack.guaranteedRarity, rng)
    return {
      id: `card-${String(packIndex)}-${String(cardIndex)}`,
      name: drawName(rarity, usedNames, rng),
      rarity,
      imageKey: rarity,
    }
  })
}

/** Generates mock revealed cards for purchased shop card packs. */
export function generateCardPackRevealCards(packs: CardPackConfig[], rng: RngFunction = Math.random): RevealedCard[] {
  const usedNames = new Set<string>()
  return packs.flatMap((pack, packIndex) => generateCardsForPack(pack, packIndex, usedNames, rng))
}
