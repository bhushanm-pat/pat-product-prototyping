/**
 * Lottery Selector Mock Data
 * Game, supplier, and game-type option lists used by
 * Ticket Earning Events selectors in the lottery backoffice.
 */

// ============================================================================
// Game & Supplier Mock Data (for Ticket Earning Events selectors)
// ============================================================================

export interface GameOption {
  code: string
  name: string
  supplier: string
  type: string
}

export interface SupplierOption {
  code: string
  name: string
}

export interface GameTypeOption {
  code: string
  name: string
}

export const mockGames: GameOption[] = [
  { code: 'sweet-bonanza', name: 'Sweet Bonanza', supplier: 'pragmatic', type: 'slots' },
  { code: 'gates-of-olympus', name: 'Gates of Olympus', supplier: 'pragmatic', type: 'slots' },
  { code: 'big-bass-bonanza', name: 'Big Bass Bonanza', supplier: 'pragmatic', type: 'slots' },
  { code: 'dog-house', name: 'The Dog House', supplier: 'pragmatic', type: 'slots' },
  { code: 'wolf-gold', name: 'Wolf Gold', supplier: 'pragmatic', type: 'slots' },
  { code: 'starlight-princess', name: 'Starlight Princess', supplier: 'pragmatic', type: 'slots' },
  { code: 'fortune-tiger', name: 'Fortune Tiger', supplier: 'pgsoft', type: 'slots' },
  { code: 'fortune-ox', name: 'Fortune Ox', supplier: 'pgsoft', type: 'slots' },
  { code: 'fortune-mouse', name: 'Fortune Mouse', supplier: 'pgsoft', type: 'slots' },
  { code: 'mahjong-ways', name: 'Mahjong Ways', supplier: 'pgsoft', type: 'slots' },
  { code: 'lucky-neko', name: 'Lucky Neko', supplier: 'pgsoft', type: 'slots' },
  { code: 'book-of-dead', name: 'Book of Dead', supplier: 'playngo', type: 'slots' },
  { code: 'reactoonz', name: 'Reactoonz', supplier: 'playngo', type: 'slots' },
  { code: 'fire-joker', name: 'Fire Joker', supplier: 'playngo', type: 'slots' },
  { code: 'crazy-time', name: 'Crazy Time', supplier: 'evolution', type: 'live' },
  { code: 'lightning-roulette', name: 'Lightning Roulette', supplier: 'evolution', type: 'live' },
  { code: 'monopoly-live', name: 'Monopoly Live', supplier: 'evolution', type: 'live' },
  { code: 'blackjack-vip', name: 'Blackjack VIP', supplier: 'evolution', type: 'live' },
  { code: 'mega-wheel', name: 'Mega Wheel', supplier: 'pragmatic', type: 'live' },
  { code: 'aviator', name: 'Aviator', supplier: 'spribe', type: 'crash' },
  { code: 'spaceman', name: 'Spaceman', supplier: 'pragmatic', type: 'crash' },
  { code: 'plinko', name: 'Plinko', supplier: 'spribe', type: 'crash' },
]

export const mockSuppliers: SupplierOption[] = [
  { code: 'pragmatic', name: 'Pragmatic Play' },
  { code: 'pgsoft', name: 'PG Soft' },
  { code: 'playngo', name: "Play'n GO" },
  { code: 'evolution', name: 'Evolution Gaming' },
  { code: 'spribe', name: 'Spribe' },
  { code: 'netent', name: 'NetEnt' },
  { code: 'microgaming', name: 'Microgaming' },
  { code: 'playtech', name: 'Playtech' },
  { code: 'novomatic', name: 'Novomatic' },
  { code: 'igt', name: 'IGT' },
]

export const mockGameTypes: GameTypeOption[] = [
  { code: 'slots', name: 'Slots' },
  { code: 'live', name: 'Live Casino' },
  { code: 'crash', name: 'Crash Games' },
  { code: 'table', name: 'Table Games' },
  { code: 'jackpot', name: 'Jackpot Games' },
  { code: 'instant', name: 'Instant Win' },
]
