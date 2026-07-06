/**
 * Pure helpers for the Chain Offer Theme editor.
 *
 * Auto-fill logic ported from prod retool's GenerateChainOffersThemeOffers.js
 * + AddChainOffersThemeOffer.js. Offer payload uses the prod nested shape:
 * stateImages / foregroundOverlays / buttonIcons / rewardIcons. Offer
 * identity is `code` (not `offerKey`); we also stamp a 1-based `position`.
 */

import {
  OFFER_COUNT_MAX,
  OFFER_COUNT_MIN,
  type ChainOfferTheme,
  type ChainOfferThemeOffer,
  type SaveChainOfferThemePayload,
} from './types'

/** Clamp `n` into [min, max]. */
function clamp(n: number, min: number, max: number): number {
  if (n < min) return min
  if (n > max) return max
  return n
}

/** Build a single offer with URLs derived from a base URL. */
function buildOffer(base: string, shouldFill: boolean, index: number): ChainOfferThemeOffer {
  const k = `offer${String(index + 1)}`
  const u = (suffix: string): string => (shouldFill ? `${base}${suffix}` : '')
  return {
    code: k,
    position: index + 1,
    stateImages: {
      lockedUrl: u(`offer_${k}_locked.webp`),
      unlockedUrl: u(`offer_${k}_unlocked.webp`),
      claimedUrl: u(`offer_${k}_claimed.webp`),
    },
    foregroundOverlays: {
      lockedUrl: u(`offer_${k}_foreground_locked.webp`),
      unlockedUrl: u(`offer_${k}_foreground_unlocked.webp`),
      claimedUrl: u(`offer_${k}_foreground_claimed.webp`),
    },
    buttonIcons: {
      defaultIconUrl: u(`button_${k}_default_icon.webp`),
      hoverIconUrl: u(`button_${k}_hover_icon.webp`),
      activeIconUrl: u(`button_${k}_active_icon.webp`),
      disabledIconUrl: u(`button_${k}_disabled_icon.webp`),
      claimedIconUrl: u(`button_${k}_claimed_icon.webp`),
    },
    rewardIcons: {
      gcIconUrl: u(`reward_${k}_gc_icon.webp`),
      scIconUrl: u(`reward_${k}_sc_icon.webp`),
      freeSpinsIconUrl: u(`reward_${k}_freespins_icon.webp`),
      purchaseIconUrl: u(`reward_${k}_purchase_icon.webp`),
    },
  }
}

/** Renumber every offer's `position` to match its array index (1-based). */
function renumberPositions(offers: readonly ChainOfferThemeOffer[]): ChainOfferThemeOffer[] {
  return offers.map((o, i) => ({ ...o, position: i + 1 }))
}

/**
 * Generate N offers with URLs built from `baseUrl`.
 * Count is clamped to [1, 32]. When `baseUrl` is empty or blank, offers have
 * empty URLs and the global image fields are NOT returned (patch preserves
 * the caller's current values). When non-empty, every URL field — including
 * globals — is filled from `baseUrl`.
 */
export function generateOffers(baseUrl: string, offerCount: number): Partial<ChainOfferTheme> {
  const count = clamp(Math.trunc(offerCount), OFFER_COUNT_MIN, OFFER_COUNT_MAX)
  const trimmed = baseUrl.trim()
  const base = trimmed.length === 0 ? '' : trimmed.endsWith('/') ? trimmed : `${trimmed}/`
  const shouldFill = base.length > 0

  const offers: ChainOfferThemeOffer[] = Array.from({ length: count }, (_, i) => buildOffer(base, shouldFill, i))

  if (!shouldFill) return { offers }

  return {
    backgroundImageUrl: `${base}background.webp`,
    headerActiveUrl: `${base}header_active.webp`,
    headerSuccessUrl: `${base}header_success.webp`,
    headerFailUrl: `${base}header_fail.webp`,
    offers,
  }
}

/** Infer the asset directory URL from already-populated standardized URLs. */
export function inferThemeAssetBaseUrl(t: ChainOfferTheme): string {
  const candidates: readonly (readonly [string, string])[] = [
    [t.backgroundImageUrl, 'background.webp'],
    [t.headerActiveUrl, 'header_active.webp'],
    [t.headerSuccessUrl, 'header_success.webp'],
    [t.headerFailUrl, 'header_fail.webp'],
    ...t.offers.flatMap((o) => [
      [o.stateImages.lockedUrl, `offer_${o.code}_locked.webp`] as const,
      [o.stateImages.unlockedUrl, `offer_${o.code}_unlocked.webp`] as const,
      [o.stateImages.claimedUrl, `offer_${o.code}_claimed.webp`] as const,
      [o.foregroundOverlays.lockedUrl, `offer_${o.code}_foreground_locked.webp`] as const,
      [o.foregroundOverlays.unlockedUrl, `offer_${o.code}_foreground_unlocked.webp`] as const,
      [o.foregroundOverlays.claimedUrl, `offer_${o.code}_foreground_claimed.webp`] as const,
      [o.buttonIcons.defaultIconUrl, `button_${o.code}_default_icon.webp`] as const,
      [o.buttonIcons.hoverIconUrl, `button_${o.code}_hover_icon.webp`] as const,
      [o.buttonIcons.activeIconUrl, `button_${o.code}_active_icon.webp`] as const,
      [o.buttonIcons.disabledIconUrl, `button_${o.code}_disabled_icon.webp`] as const,
      [o.buttonIcons.claimedIconUrl, `button_${o.code}_claimed_icon.webp`] as const,
      [o.rewardIcons.gcIconUrl, `reward_${o.code}_gc_icon.webp`] as const,
      [o.rewardIcons.scIconUrl, `reward_${o.code}_sc_icon.webp`] as const,
      [o.rewardIcons.freeSpinsIconUrl, `reward_${o.code}_freespins_icon.webp`] as const,
      [o.rewardIcons.purchaseIconUrl, `reward_${o.code}_purchase_icon.webp`] as const,
    ]),
  ]
  for (const [url, suffix] of candidates) {
    if (url.endsWith(suffix)) return url.slice(0, -suffix.length)
  }
  return ''
}

/**
 * Create a blank offer whose `code` is the next `offer{N+1}` slot based on
 * the max numeric suffix in `existing`. All URL fields start empty.
 */
export function createEmptyOffer(existing: readonly ChainOfferThemeOffer[]): ChainOfferThemeOffer {
  const nums = existing.map((o) => {
    const m = /^offer(\d+)$/.exec(o.code)
    return m === null ? 0 : Number(m[1])
  })
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1
  return {
    code: `offer${String(next)}`,
    position: existing.length + 1,
    stateImages: { lockedUrl: '', unlockedUrl: '', claimedUrl: '' },
    foregroundOverlays: { lockedUrl: '', unlockedUrl: '', claimedUrl: '' },
    buttonIcons: {
      defaultIconUrl: '',
      hoverIconUrl: '',
      activeIconUrl: '',
      disabledIconUrl: '',
      claimedIconUrl: '',
    },
    rewardIcons: {
      gcIconUrl: '',
      scIconUrl: '',
      freeSpinsIconUrl: '',
      purchaseIconUrl: '',
    },
  }
}

/** Patch a single offer by `code` in an immutable list. */
export function patchOffer(
  offers: readonly ChainOfferThemeOffer[],
  code: string,
  patch: Partial<ChainOfferThemeOffer>,
): ChainOfferThemeOffer[] {
  return offers.map((o) => (o.code === code ? { ...o, ...patch } : o))
}

/** Remove an offer by `code` and renumber positions. */
export function removeOffer(offers: readonly ChainOfferThemeOffer[], code: string): ChainOfferThemeOffer[] {
  return renumberPositions(offers.filter((o) => o.code !== code))
}

/**
 * Duplicate the offer at `code`, inserted immediately after the source.
 * The new offer gets a fresh `offerN` code picked by `createEmptyOffer`
 * rules so we never produce a duplicate code. Returns the source list
 * untouched when `code` is not found.
 */
export function duplicateOffer(
  offers: readonly ChainOfferThemeOffer[],
  code: string,
): { offers: ChainOfferThemeOffer[]; newKey: string } {
  const idx = offers.findIndex((o) => o.code === code)
  if (idx < 0) return { offers: [...offers], newKey: code }
  const source = offers[idx]
  if (source === undefined) return { offers: [...offers], newKey: code }
  const fresh = createEmptyOffer(offers)
  const copy: ChainOfferThemeOffer = { ...source, code: fresh.code }
  const next = renumberPositions([...offers.slice(0, idx + 1), copy, ...offers.slice(idx + 1)])
  return { offers: next, newKey: copy.code }
}

/** True when an offer has at least one URL populated — used to gate the
 *  confirm-before-delete dialog on the offer row. */
export function isOfferConfigured(offer: ChainOfferThemeOffer): boolean {
  const urls: readonly string[] = [
    offer.stateImages.lockedUrl,
    offer.stateImages.unlockedUrl,
    offer.stateImages.claimedUrl,
    offer.foregroundOverlays.lockedUrl,
    offer.foregroundOverlays.unlockedUrl,
    offer.foregroundOverlays.claimedUrl,
    offer.buttonIcons.defaultIconUrl,
    offer.buttonIcons.hoverIconUrl,
    offer.buttonIcons.activeIconUrl,
    offer.buttonIcons.disabledIconUrl,
    offer.buttonIcons.claimedIconUrl,
    offer.rewardIcons.gcIconUrl,
    offer.rewardIcons.scIconUrl,
    offer.rewardIcons.freeSpinsIconUrl,
    offer.rewardIcons.purchaseIconUrl,
  ]
  return urls.some((url) => url.length > 0)
}

/** Count required-URL fields populated on an offer — drives the row badge. */
export function countRequiredFilled(offer: ChainOfferThemeOffer): {
  filled: number
  total: number
} {
  let filled = 0
  if (offer.stateImages.lockedUrl.length > 0) filled += 1
  if (offer.stateImages.unlockedUrl.length > 0) filled += 1
  if (offer.stateImages.claimedUrl.length > 0) filled += 1
  return { filled, total: 3 }
}

/** Build the wire payload from in-memory form state. Prod sends `id` as a
 *  top-level peer of `dynamicFigmaTheme` (functions.rsx:4825). */
export function buildSavePayload(t: ChainOfferTheme): SaveChainOfferThemePayload {
  return { id: t.id ?? null, dynamicFigmaTheme: t }
}
