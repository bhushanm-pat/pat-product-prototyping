/**
 * Style Series — data layer
 *
 * Week-long, invitation-based competitive series themed on the existing
 * playstyle decks. Pure helpers only: calendar math (UTC days), continuous
 * deck rotation (deduped per brand), deterministic bot fields, and the
 * disclosed scoring/prize tables.
 *
 * All time-dependent helpers take an explicit `now` so settlement is
 * deterministic in tests and honest under the demo clock offset
 * (the offset shifts the whole clock; no surface renders a fake timer).
 *
 * Compliance posture: free opt-in, progress by play only (HC-3); SC appears
 * only in the disclosed top ladder ranks with a fixed weekly budget (HC-4);
 * scoring reacts to platform-visible settled spins only (HC-1).
 */

import type { BrandId } from '@/app/brands'
import { getLobbyCategories, type LobbyGame } from '@/app/data/getLobbyGames'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'
import type { PackType } from '@/app/stores/cards/useCardPackStore'

/** Milliseconds in one UTC day. */
export const DAY_MS = 86_400_000

/** Minimum spin amount (SC) for a spin to score stage points. */
export const MIN_STAGE_SPIN_SC = 0.2

/** Number of deterministic bots competing in every stage. */
export const STAGE_BOT_COUNT = 24

/** Disclosed qualification rule (play cadence only — never spend). */
export const QUALIFICATION_RULE = 'Invites unlock with regular play — active 3 of the last 7 days.'

/** Stage deck identity (self-contained — decoupled from any other feature). */
export type StyleSeriesDeckId = 'big-features' | 'fast-spins' | 'fresh-drops' | 'classic-chill'

/** One rotating stage deck: a named play style backed by real lobby games. */
export interface StyleSeriesDeck {
  id: StyleSeriesDeckId
  title: string
  tagline: string
  emblem: string
  games: LobbyGame[]
}

/** One settled (banked) daily stage for the local player. */
export interface StyleSeriesStageResult {
  /** 0=Mon .. 6=Sun (UTC) */
  dayIndex: number
  deckId: StyleSeriesDeckId
  points: number
  /** null = did not enter (zero points) */
  placement: number | null
  seriesPoints: number
  prizeGC: number
  prizePack: PackType | null
}

/** Final outcome of a settled series week. */
export interface StyleSeriesSeriesOutcome {
  rank: number
  /** Counted stage series-points, descending (max 3 entries). */
  bestThree: number[]
  seriesScore: number
  prizeGC: number
  prizePack: PackType | null
  /** Disclosed top-table SC only; rendered separately from GC (HC-5). */
  prizeSC: number
}

/** Deterministic mock competitor for one series week. */
export interface StyleSeriesBot {
  name: string
  /** Stage score per dayIndex 0..6. */
  stageScores: number[]
}

/** Stage prize row of the disclosed table. */
export interface StyleSeriesStagePrize {
  gc: number
  pack: PackType | null
}

/** Series ladder prize row of the disclosed table. */
export interface StyleSeriesLadderPrize {
  gc: number
  pack: PackType | null
  sc: number
}

/** Deck emblem images generated for the series (public-root paths). */
export const DECK_EMBLEMS: Record<StyleSeriesDeckId, string> = {
  'big-features': '/assets/images/style-series/deck-big-features.png',
  'fast-spins': '/assets/images/style-series/deck-fast-spins.png',
  'fresh-drops': '/assets/images/style-series/deck-fresh-drops.png',
  'classic-chill': '/assets/images/style-series/deck-classic-chill.png',
}

/** Series trophy emblem (ladder header, final ceremony). */
export const SERIES_TROPHY_IMAGE = '/assets/images/style-series/series-trophy.png'

/** Invite flourish backdrop for the lobby rail invite state. */
export const INVITE_FLOURISH_IMAGE = '/assets/images/style-series/invite-flourish.png'

/** Short weekday labels indexed by dayIndex (0=Mon). */
export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

/** Returns whether Style Series exists for the active brand. */
export function isStyleSeriesSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Returns the absolute UTC day number (days since epoch) for `now`. */
export function getAbsoluteDay(now: Date): number {
  return Math.floor(now.getTime() / DAY_MS)
}

/** Returns the Monday-based weekday index (0=Mon .. 6=Sun) for `now` in UTC. */
export function getUtcDayIndex(now: Date): number {
  return (now.getUTCDay() + 6) % 7
}

/** Returns the UTC timestamp (ms) at which the current stage day ends. */
export function getStageEndMs(now: Date): number {
  return (getAbsoluteDay(now) + 1) * DAY_MS
}

/**
 * Returns the ISO-week key (e.g. `2026-W23`) for `now` in UTC.
 * Week boundaries are Monday 00:00 UTC — the series calendar.
 */
export function getWeekKey(now: Date): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  d.setUTCDate(d.getUTCDate() - getUtcDayIndex(d) + 3) // Thursday decides the ISO year
  const isoYear = d.getUTCFullYear()
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4))
  firstThursday.setUTCDate(firstThursday.getUTCDate() - getUtcDayIndex(firstThursday) + 3)
  const week = 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * DAY_MS))
  return `${String(isoYear)}-W${String(week).padStart(2, '0')}`
}

/** Returns the absolute day of this week's Monday for `now`. */
export function getWeekStartAbsoluteDay(now: Date): number {
  return getAbsoluteDay(now) - getUtcDayIndex(now)
}

interface DeckBlueprint {
  id: StyleSeriesDeckId
  title: string
  tagline: string
  categoryCodes: string[]
  brandCategoryCodes?: Partial<Record<BrandId, string[]>>
}

/**
 * Self-contained deck blueprints mapping play styles to existing lobby
 * category codes per brand. No dependency on any other feature module.
 */
const DECK_BLUEPRINTS: DeckBlueprint[] = [
  {
    id: 'big-features',
    title: 'Big features',
    tagline: 'Bonus-heavy slots, Hold & Win picks, and jackpot runs.',
    categoryCodes: ['PTF', 'HAW', 'GCT', 'PJP', 'play-the-feature', 'hold-and-win', 'exclusive', 'jackpot'],
    brandCategoryCodes: {
      jackpota: ['JPTEXCL', 'HAW', 'top'],
    },
  },
  {
    id: 'fast-spins',
    title: 'Fast spins',
    tagline: 'High-tempo picks from popular and trending categories.',
    categoryCodes: ['top', 'SNW', 'new', 'recnew', 'recommend', 'popular', 'slots'],
  },
  {
    id: 'fresh-drops',
    title: 'Fresh drops',
    tagline: 'Recent releases and first-look games.',
    categoryCodes: ['new', 'recnew', 'recommended-new', 'top10', 'GSP'],
    brandCategoryCodes: {
      jackpota: ['new', 'top'],
    },
  },
  {
    id: 'classic-chill',
    title: 'Classic chill',
    tagline: 'Classic slots, Megaways, arcade, and easy-return favorites.',
    categoryCodes: ['Cla', 'Meg', 'ARC', 'SLINGO', 'classic-games', 'megaways', 'arcade', 'slingo'],
  },
]

/** Maximum games shown/eligible per stage deck. */
export const MAX_GAMES_PER_DECK = 6

function uniqueGames(games: LobbyGame[]): LobbyGame[] {
  const seen = new Set<string>()
  const unique: LobbyGame[] = []
  for (const game of games) {
    if (seen.has(game.code)) continue
    seen.add(game.code)
    unique.push(game)
  }
  return unique
}

function gamesForCategoryCodes(
  categories: ReturnType<typeof getLobbyCategories>,
  codes: readonly string[],
): LobbyGame[] {
  const byCode = new Map(categories.map((category) => [category.code, category.products]))
  return codes.flatMap((code) => byCode.get(code) ?? [])
}

/**
 * Returns the brand's distinct stage decks built from live lobby categories.
 *
 * Decks that resolve to no games, or whose game sets collapse to an
 * already-used signature, are dropped — two stage days never share an
 * identical game list (rotation stays honest).
 */
export function getStageDecks(brandId: BrandId): StyleSeriesDeck[] {
  if (!isStyleSeriesSupported(brandId)) return []

  const categories = getLobbyCategories(brandId)
  const seen = new Set<string>()
  const decks: StyleSeriesDeck[] = []

  for (const blueprint of DECK_BLUEPRINTS) {
    const codes = blueprint.brandCategoryCodes?.[brandId] ?? blueprint.categoryCodes
    const games = uniqueGames(gamesForCategoryCodes(categories, codes)).slice(0, MAX_GAMES_PER_DECK)
    if (games.length === 0) continue

    const signature = games
      .map((game) => game.code)
      .sort()
      .join('|')
    if (seen.has(signature)) continue
    seen.add(signature)

    decks.push({
      id: blueprint.id,
      title: blueprint.title,
      tagline: blueprint.tagline,
      emblem: DECK_EMBLEMS[blueprint.id],
      games,
    })
  }

  return decks
}

/** Returns the deck for an absolute day (continuous rotation across weeks). */
export function getDeckForDay(brandId: BrandId, absoluteDay: number): StyleSeriesDeck | null {
  const decks = getStageDecks(brandId)
  if (decks.length === 0) return null
  return decks[((absoluteDay % decks.length) + decks.length) % decks.length] ?? null
}

/** FNV-1a string hash → unsigned 32-bit seed. */
function hashString(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** mulberry32 PRNG — deterministic [0,1) stream from a 32-bit seed. */
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const BOT_NAME_POOL = [
  'Marcus',
  'Sofia',
  'Dmitri',
  'Lena',
  'Carlos',
  'Priya',
  'Jonas',
  'Amara',
  'Felix',
  'Nadia',
  'Tyler',
  'Ingrid',
  'Mateo',
  'Yuki',
  'Brandon',
  'Chiara',
  'Omar',
  'Greta',
  'Devon',
  'Paula',
  'Sergei',
  'Holly',
  'Andre',
  'Mira',
  'Caleb',
  'Rosa',
  'Viktor',
  'Jade',
] as const

/** Masks a name like the big-win swimlane does ("Mar***"). */
function maskName(name: string): string {
  return `${name.slice(0, 3)}***`
}

/**
 * Returns the deterministic bot field for a brand + series week.
 *
 * Mock data: bots stand in for real players in production. Identities and
 * scores derive purely from (brandId, weekKey), so reloads never reshuffle
 * the field. Scores skew low so steady play can climb the midfield.
 */
export function getStageBots(brandId: BrandId, weekKey: string): StyleSeriesBot[] {
  const rand = mulberry32(hashString(`${brandId}:${weekKey}:style-series`))
  const namePool = [...BOT_NAME_POOL]
  const bots: StyleSeriesBot[] = []

  for (let i = 0; i < STAGE_BOT_COUNT; i++) {
    const nameIndex = Math.floor(rand() * namePool.length)
    const [name] = namePool.splice(nameIndex, 1)
    const stageScores: number[] = []
    for (let day = 0; day < 7; day++) {
      const skew = rand()
      stageScores.push(Math.floor(100 + skew * skew * 4900))
    }
    bots.push({ name: maskName(name ?? `Player${String(i + 1)}`), stageScores })
  }

  return bots
}

/** Returns 1-based placement of `points` against the bots' day scores; null when no points. */
export function computeStagePlacement(points: number, bots: StyleSeriesBot[], dayIndex: number): number | null {
  if (points <= 0) return null
  const ahead = bots.filter((bot) => (bot.stageScores[dayIndex] ?? 0) > points).length
  return ahead + 1
}

/** Disclosed stage prize table (placement ranges, best first). */
export const STAGE_PRIZE_TABLE: Array<{ from: number; to: number; prize: StyleSeriesStagePrize }> = [
  { from: 1, to: 1, prize: { gc: 5000, pack: 'basic' } },
  { from: 2, to: 3, prize: { gc: 2500, pack: 'basic' } },
  { from: 4, to: 10, prize: { gc: 1000, pack: null } },
]

/** Returns the stage prize for a placement (entered-but-unplaced → empty prize). */
export function stagePrizeFor(placement: number | null): StyleSeriesStagePrize {
  if (placement === null) return { gc: 0, pack: null }
  for (const row of STAGE_PRIZE_TABLE) {
    if (placement >= row.from && placement <= row.to) return row.prize
  }
  return { gc: 0, pack: null }
}

/** Disclosed stage-placement → series-points conversion. */
export const SERIES_POINTS_TABLE: Array<{ from: number; to: number; points: number }> = [
  { from: 1, to: 1, points: 100 },
  { from: 2, to: 3, points: 80 },
  { from: 4, to: 10, points: 60 },
  { from: 11, to: 20, points: 40 },
]

/** Returns series points for a stage placement (entered floor = 20). */
export function seriesPointsFor(placement: number | null): number {
  if (placement === null) return 0
  for (const row of SERIES_POINTS_TABLE) {
    if (placement >= row.from && placement <= row.to) return row.points
  }
  return 20
}

/**
 * Disclosed series ladder. SC sits only in the top ranks; weekly SC budget is
 * the table sum (25 + 2×10 = 45 SC per brand per week) — HC-4.
 */
export const SERIES_LADDER_TABLE: Array<{ from: number; to: number; prize: StyleSeriesLadderPrize }> = [
  { from: 1, to: 1, prize: { gc: 50_000, pack: 'diamond', sc: 25 } },
  { from: 2, to: 3, prize: { gc: 25_000, pack: 'gold', sc: 10 } },
  { from: 4, to: 10, prize: { gc: 10_000, pack: 'gold', sc: 0 } },
  { from: 11, to: 25, prize: { gc: 5_000, pack: 'basic', sc: 0 } },
]

/** Participant floor prize (≥1 banked result, outside ladder ranks). */
export const SERIES_PARTICIPANT_PRIZE: StyleSeriesLadderPrize = { gc: 2_500, pack: null, sc: 0 }

/** Returns the ladder prize for a final rank (participants always get the floor). */
export function seriesPrizeFor(rank: number, hasResult: boolean): StyleSeriesLadderPrize {
  if (!hasResult) return { gc: 0, pack: null, sc: 0 }
  for (const row of SERIES_LADDER_TABLE) {
    if (rank >= row.from && rank <= row.to) return row.prize
  }
  return SERIES_PARTICIPANT_PRIZE
}

/** Returns the best-3 series points and their sum for banked results. */
export function computeBestThree(results: StyleSeriesStageResult[]): { bestThree: number[]; seriesScore: number } {
  const bestThree = results
    .map((result) => result.seriesPoints)
    .filter((points) => points > 0)
    .sort((a, b) => b - a)
    .slice(0, 3)
  return { bestThree, seriesScore: bestThree.reduce((sum, points) => sum + points, 0) }
}

/**
 * Returns each bot's series score (best-3 of their stage placements among
 * bots, settled days only). Mock approximation: bot placements ignore the
 * local player's insertion — deterministic and stable across reloads.
 */
export function getBotSeriesScores(bots: StyleSeriesBot[], settledThroughDay: number): number[] {
  return bots.map((bot) => {
    const perDayPoints: number[] = []
    for (let day = 0; day <= Math.min(settledThroughDay, 6); day++) {
      const score = bot.stageScores[day] ?? 0
      const ahead = bots.filter((other) => other !== bot && (other.stageScores[day] ?? 0) > score).length
      perDayPoints.push(seriesPointsFor(ahead + 1))
    }
    return perDayPoints
      .sort((a, b) => b - a)
      .slice(0, 3)
      .reduce((sum, points) => sum + points, 0)
  })
}

/** Returns 1-based series rank of `seriesScore` against bot series scores. */
export function computeSeriesRank(seriesScore: number, botSeriesScores: number[]): number {
  return botSeriesScores.filter((score) => score > seriesScore).length + 1
}

/** Stage scoring formula (tournament norms): floor(bet×10) + floor(win×5). */
export function stagePointsForSpin(totalBet: number, winAmount: number): number {
  if (!Number.isFinite(totalBet) || !Number.isFinite(winAmount) || winAmount < 0) return 0
  if (totalBet < MIN_STAGE_SPIN_SC) return 0
  return Math.floor(totalBet * 10) + Math.floor(winAmount * 5)
}
