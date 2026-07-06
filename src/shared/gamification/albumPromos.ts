/**
 * Album Promo Windows ("Town Events")
 *
 * Time-windowed modifier events over a card collection: pack boom (+cards per
 * pack opened during the window), bonus meter (lower trail-meter target),
 * double stars (recycle/duplicate credit multiplier), and spotlight set
 * (boosted odds for one set's new cards). Promos modify platform-side
 * collectible odds and pacing only — never casino game math (HC-1), never a
 * purchase path (HC-3), never SC amounts (HC-4). Countdowns derive from the
 * authored windows, so urgency is honest by construction (HC-8).
 *
 * Status is derived from the window vs `now`; `draft` is the only manual
 * gate. Player-facing effect copy comes exclusively from
 * {@link getPromoEffectCopy} so an author cannot overstate an effect.
 */

export type AlbumPromoType = 'pack-boom' | 'bonus-meter' | 'double-stars' | 'spotlight-set'

export type AlbumPromoStatus = 'draft' | 'scheduled' | 'live' | 'ended'

export interface AlbumPromoConfig {
  code: string
  type: AlbumPromoType
  /** Operator-facing name, also the player banner title. */
  name: string
  /** Target collection config code (e.g. 'frontier-trail-s4'). */
  albumCode: string
  /** Target set code — required for `spotlight-set`, unused otherwise. */
  setCode?: string
  /**
   * Effect parameter: boom = extra cards (1-2), bonus-meter = target
   * reduction (1-4), double-stars = multiplier (2-3), spotlight = likelihood
   * factor (2-4).
   */
  param: number
  /** ISO datetime the window opens. */
  startsAt: string
  /** ISO datetime the window closes. */
  endsAt: string
  /** Manual gate: drafts never go live regardless of window. */
  draft: boolean
  owner: string
  modified_at: string
}

/** Combined live effects after stacking rules are applied. */
export interface PromoEffects {
  /** Extra cards dealt per pack opened now (0 = none live). */
  packBonusCards: number
  /** Trail-meter target reduction (0 = none live). */
  meterTargetReduction: number
  /** Star credit multiplier (1 = none live). */
  starMultiplier: number
  /** Spotlight boost for one set's new cards, or null. */
  spotlight: { setCode: string; factor: number } | null
}

/**
 * Baseline trail-meter target (spins per pack). Single source of truth shared
 * by the app meter constant and the bonus-meter effect copy.
 */
export const TRAIL_METER_BASE_TARGET = 12

/** Effects when no promo window is live. */
export const NO_PROMO_EFFECTS: PromoEffects = {
  packBonusCards: 0,
  meterTargetReduction: 0,
  starMultiplier: 1,
  spotlight: null,
}

/** Banner priority — ordered by act-now value for the player. */
const BANNER_PRIORITY: Record<AlbumPromoType, number> = {
  'pack-boom': 0,
  'spotlight-set': 1,
  'double-stars': 2,
  'bonus-meter': 3,
}

/** Per-type parameter bounds enforced by authoring validation. */
export const PROMO_PARAM_BOUNDS: Record<AlbumPromoType, { min: number; max: number; label: string }> = {
  'pack-boom': { min: 1, max: 2, label: 'Extra cards per pack' },
  'bonus-meter': { min: 1, max: 4, label: 'Meter target reduction' },
  'double-stars': { min: 2, max: 3, label: 'Star multiplier' },
  'spotlight-set': { min: 2, max: 4, label: 'Likelihood factor' },
}

/** Operator-facing display names per promo type. */
export const PROMO_TYPE_LABELS: Record<AlbumPromoType, string> = {
  'pack-boom': 'Pack Boom',
  'bonus-meter': 'Bonus Meter',
  'double-stars': 'Double Stars',
  'spotlight-set': 'Spotlight Set',
}

/**
 * Seed schedule: two overlapping live windows plus two scheduled ones so
 * every player surface state is demonstrable. All inside frontier-trail-s4
 * (2026-06-01 → 2026-07-31).
 */
export const ALBUM_PROMO_SEED: AlbumPromoConfig[] = [
  {
    code: 'boom-jun-w2',
    type: 'pack-boom',
    name: 'Pack Boom',
    albumCode: 'frontier-trail-s4',
    param: 1,
    startsAt: '2026-06-08T00:00:00Z',
    endsAt: '2026-06-14T23:59:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-05T10:00:00Z',
  },
  {
    code: 'stars-jun-w2',
    type: 'double-stars',
    name: 'Double Stars',
    albumCode: 'frontier-trail-s4',
    param: 2,
    startsAt: '2026-06-09T00:00:00Z',
    endsAt: '2026-06-12T23:59:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-05T10:05:00Z',
  },
  {
    code: 'spotlight-goldrush-jun',
    type: 'spotlight-set',
    name: 'Gold Rush Spotlight',
    albumCode: 'frontier-trail-s4',
    setCode: 'gold-rush',
    param: 2,
    startsAt: '2026-06-13T00:00:00Z',
    endsAt: '2026-06-15T23:59:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-06T09:00:00Z',
  },
  {
    code: 'meter-jun-w3',
    type: 'bonus-meter',
    name: 'Fast Trail Day',
    albumCode: 'frontier-trail-s4',
    param: 2,
    startsAt: '2026-06-16T00:00:00Z',
    endsAt: '2026-06-17T23:59:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-06T09:10:00Z',
  },
]

/**
 * Derives a promo's lifecycle status from its window relative to `nowMs`.
 *
 * @param promo - Promo config to inspect.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Derived status; `draft` wins over any window state.
 */
export function getPromoStatus(promo: AlbumPromoConfig, nowMs: number): AlbumPromoStatus {
  if (promo.draft) return 'draft'
  if (nowMs < Date.parse(promo.startsAt)) return 'scheduled'
  if (nowMs < Date.parse(promo.endsAt)) return 'live'
  return 'ended'
}

/**
 * Returns the promos live for an album at `nowMs` (drafts excluded).
 *
 * @param promos - Full schedule to filter.
 * @param albumCode - Target collection config code.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Live promos, banner-priority order.
 */
export function getLivePromos(
  promos: readonly AlbumPromoConfig[],
  albumCode: string,
  nowMs: number,
): AlbumPromoConfig[] {
  return promos.filter((p) => p.albumCode === albumCode && getPromoStatus(p, nowMs) === 'live').sort(byBannerPriority)
}

/**
 * Returns scheduled (future, non-draft) promos for an album, soonest first.
 *
 * @param promos - Full schedule to filter.
 * @param albumCode - Target collection config code.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Upcoming promos sorted by start time.
 */
export function getUpcomingPromos(
  promos: readonly AlbumPromoConfig[],
  albumCode: string,
  nowMs: number,
): AlbumPromoConfig[] {
  return promos
    .filter((p) => p.albumCode === albumCode && getPromoStatus(p, nowMs) === 'scheduled')
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
}

function byBannerPriority(a: AlbumPromoConfig, b: AlbumPromoConfig): number {
  const prio = BANNER_PRIORITY[a.type] - BANNER_PRIORITY[b.type]
  if (prio !== 0) return prio
  return Date.parse(a.endsAt) - Date.parse(b.endsAt)
}

/**
 * Picks the single banner promo from a live list: highest type priority
 * (boom > spotlight > stars > meter), tie-break soonest end.
 *
 * @param live - Live promos (any order).
 * @returns The banner promo, or null when none are live.
 */
export function selectBannerPromo(live: readonly AlbumPromoConfig[]): AlbumPromoConfig | null {
  return [...live].sort(byBannerPriority)[0] ?? null
}

/**
 * Combines live promos into engine effects. Different types stack; same-type
 * concurrent windows do not — the strongest effect wins.
 *
 * @param live - Live promos for one album.
 * @returns Combined effects (NO_PROMO_EFFECTS shape when list is empty).
 */
export function resolvePromoEffects(live: readonly AlbumPromoConfig[]): PromoEffects {
  let packBonusCards = 0
  let meterTargetReduction = 0
  let starMultiplier = 1
  let spotlight: PromoEffects['spotlight'] = null

  for (const promo of live) {
    if (promo.type === 'pack-boom') packBonusCards = Math.max(packBonusCards, promo.param)
    if (promo.type === 'bonus-meter') meterTargetReduction = Math.max(meterTargetReduction, promo.param)
    if (promo.type === 'double-stars') starMultiplier = Math.max(starMultiplier, promo.param)
    if (promo.type === 'spotlight-set' && promo.setCode !== undefined && promo.param > (spotlight?.factor ?? 0)) {
      spotlight = { setCode: promo.setCode, factor: promo.param }
    }
  }

  return { packBonusCards, meterTargetReduction, starMultiplier, spotlight }
}

/**
 * The single source of player-facing effect copy. Used by app surfaces and
 * the backoffice preview alike so authored copy can never overstate the
 * configured effect.
 *
 * @param promo - Promo to describe.
 * @param setName - Display name for the spotlight set (falls back to the set code).
 * @returns One-line effect description.
 */
export function getPromoEffectCopy(promo: AlbumPromoConfig, setName?: string): string {
  switch (promo.type) {
    case 'pack-boom':
      return promo.param === 1
        ? 'Packs opened during the event deal +1 card'
        : `Packs opened during the event deal +${String(promo.param)} cards`
    case 'bonus-meter':
      return `Trail packs every ${String(TRAIL_METER_BASE_TARGET - promo.param)} spins (down from ${String(TRAIL_METER_BASE_TARGET)})`
    case 'double-stars':
      return `Duplicates recycle for ${String(promo.param)}x stars`
    case 'spotlight-set':
      return `New cards from ${setName ?? promo.setCode ?? 'the spotlight set'} are ${String(promo.param)}x as likely`
  }
}

export interface AlbumPromoErrors {
  name?: string
  albumCode?: string
  setCode?: string
  param?: string
  window?: string
}

interface PromoAlbumFacts {
  startDate: string
  endDate: string
  setCodes: readonly string[]
}

/**
 * Validates an authored promo against its target album.
 *
 * @param promo - Promo config under edit.
 * @param album - Target album window and set codes, or null when unresolved.
 * @returns Field-keyed error messages; empty object when valid.
 */
export function validateAlbumPromo(promo: AlbumPromoConfig, album: PromoAlbumFacts | null): AlbumPromoErrors {
  const errors: AlbumPromoErrors = {}
  if (promo.name.trim().length === 0) errors.name = 'Name is required.'
  if (promo.albumCode.trim().length === 0 || album === null) errors.albumCode = 'Target collection is required.'

  const bounds = PROMO_PARAM_BOUNDS[promo.type]
  if (promo.param < bounds.min || promo.param > bounds.max) {
    errors.param = `${bounds.label} must be between ${String(bounds.min)} and ${String(bounds.max)}.`
  }

  const setCodeError = validateSpotlightSet(promo, album)
  if (setCodeError !== undefined) errors.setCode = setCodeError

  const windowError = validateWindow(promo, album)
  if (windowError !== undefined) errors.window = windowError

  return errors
}

function validateSpotlightSet(promo: AlbumPromoConfig, album: PromoAlbumFacts | null): string | undefined {
  if (promo.type !== 'spotlight-set') return undefined
  if (promo.setCode === undefined || promo.setCode.length === 0) return 'Spotlight requires a target set.'
  if (album !== null && !album.setCodes.includes(promo.setCode)) return 'Set does not belong to the target collection.'
  return undefined
}

function validateWindow(promo: AlbumPromoConfig, album: PromoAlbumFacts | null): string | undefined {
  const start = Date.parse(promo.startsAt)
  const end = Date.parse(promo.endsAt)
  if (Number.isNaN(start) || Number.isNaN(end)) return 'Start and end are required.'
  if (end <= start) return 'End must be after start.'
  if (album !== null && (start < Date.parse(album.startDate) || end > Date.parse(album.endDate))) {
    return 'Window must lie within the collection season.'
  }
  return undefined
}
