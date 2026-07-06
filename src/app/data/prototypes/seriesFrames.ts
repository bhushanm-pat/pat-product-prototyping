/**
 * Series Frames — data layer
 *
 * Earned-only avatar frames: permanent cosmetic recognitions of real Style
 * Series outcomes. No currency, no purchase path — a frame exists only as
 * proof of play (the top tier is explicitly unbuyable by design).
 */

/** Frame tiers, ascending prestige. */
export type SeriesFrameId = 'finisher' | 'top10' | 'champion'

/** One frame definition with its plainly-disclosed unlock rule. */
export interface SeriesFrameDef {
  id: SeriesFrameId
  label: string
  /** Honest, single-line unlock rule shown on locked frames. */
  rule: string
  /** 1..3, drives the ring treatment. */
  tier: number
}

/** Durable, account-relevant series facts (monotonic — they only improve). */
export interface SeriesCareerFacts {
  /** Ever banked a stage result with points (any brand). */
  bankedResult: boolean
  /** Best week-final rank ever achieved (lower is better), null = none. */
  bestRank: number | null
}

/** The full frame catalog, ascending tier. */
export const SERIES_FRAMES: SeriesFrameDef[] = [
  { id: 'finisher', label: 'Series Finisher', rule: 'Bank a stage result in any series week.', tier: 1 },
  { id: 'top10', label: 'Top 10', rule: 'Finish a series week in the top 10.', tier: 2 },
  { id: 'champion', label: 'Series Champion', rule: 'Win a series week.', tier: 3 },
]

/** Returns the frame definition for an id. */
export function getFrameDef(id: SeriesFrameId): SeriesFrameDef {
  const def = SERIES_FRAMES.find((frame) => frame.id === id)
  if (!def) throw new Error(`unknown frame: ${id}`)
  return def
}

/** Returns the set of unlocked frame ids for the given career facts. */
export function unlockedFrames(facts: SeriesCareerFacts): SeriesFrameId[] {
  const unlocked: SeriesFrameId[] = []
  if (facts.bankedResult) unlocked.push('finisher')
  if (facts.bestRank !== null && facts.bestRank <= 10) unlocked.push('top10')
  if (facts.bestRank === 1) unlocked.push('champion')
  return unlocked
}

/** Returns the highest newly-unlocked frame when facts improve, else null. */
export function newlyUnlockedFrame(before: SeriesCareerFacts, after: SeriesCareerFacts): SeriesFrameDef | null {
  const beforeSet = new Set(unlockedFrames(before))
  const fresh = unlockedFrames(after).filter((id) => !beforeSet.has(id))
  if (fresh.length === 0) return null
  return fresh.map(getFrameDef).sort((a, b) => b.tier - a.tier)[0] ?? null
}

/** Merges facts monotonically (flags or-ed, bestRank min). */
export function mergeFacts(current: SeriesCareerFacts, incoming: Partial<SeriesCareerFacts>): SeriesCareerFacts {
  const bestRank =
    incoming.bestRank === undefined || incoming.bestRank === null
      ? current.bestRank
      : current.bestRank === null
        ? incoming.bestRank
        : Math.min(current.bestRank, incoming.bestRank)
  return {
    bankedResult: current.bankedResult || incoming.bankedResult === true,
    bestRank,
  }
}

/** Empty facts baseline. */
export const EMPTY_FACTS: SeriesCareerFacts = { bankedResult: false, bestRank: null }
