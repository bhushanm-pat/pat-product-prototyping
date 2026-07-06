/**
 * Chain Offer ZIP Extractor
 *
 * Extracts and processes chain offer theme ZIP files.
 * Creates blob URLs for all images that need to be cleaned up on unmount.
 */

import type {
  ChainOfferExport,
  ExtractedChainOfferAssets,
  OfferState,
  ButtonState,
  ChainOfferImageBounds,
} from '../types'
import {
  extractFigmaZipStateImageGroups,
  extractFigmaZipStateImageSet,
  extractOptionalFigmaZipImage,
  readFigmaPositionsJson,
  revokeNestedRecordUrls,
  revokeOptionalUrl,
  revokeRecordUrls,
  withFigmaZipRuntime,
  type FigmaZipImageStateGroup,
  type FigmaZipRuntime,
} from '@/app/components/dialogs/shared/figmaZipRuntime'
import { logger } from '@/shared/logger'

type HeaderImageState = 'active' | 'success' | 'fail'
type IconButtonState = Exclude<ButtonState, 'active'>

const FALLBACK_REWARD_ICONS: Record<string, string> = {
  rr: '/assets/rr.png',
  xp: '/assets/xp.png',
  collectiblePack: '/assets/images/shop-new/card-pack-icon-ai.webp',
}

/**
 * Normalize an ImageBounds-like object that may use width/height instead of w/h.
 */
function normalizeImageBounds(bounds: Record<string, unknown>): ChainOfferImageBounds {
  const x = typeof bounds.x === 'number' ? bounds.x : 0
  const y = typeof bounds.y === 'number' ? bounds.y : 0
  const w = typeof bounds.w === 'number' ? bounds.w : typeof bounds.width === 'number' ? bounds.width : 0
  const h = typeof bounds.h === 'number' ? bounds.h : typeof bounds.height === 'number' ? bounds.height : 0
  const result: ChainOfferImageBounds = { x, y, w, h }
  if (typeof bounds.rotation === 'number') result.rotation = bounds.rotation
  return result
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function toBoundsRecord(bounds: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(bounds)) return {}

  const entries: Record<string, Record<string, unknown>> = {}
  for (const [key, value] of Object.entries(bounds)) {
    entries[key] = isRecord(value) ? value : {}
  }
  return entries
}

/**
 * Normalize state bounds keys to capitalized form and dimension fields to w/h.
 */
function normalizeStateBoundsKeys(bounds: unknown): Record<string, ChainOfferImageBounds> {
  const normalized: Record<string, ChainOfferImageBounds> = {}
  for (const [key, value] of Object.entries(toBoundsRecord(bounds))) {
    const capitalized = key.charAt(0).toUpperCase() + key.slice(1).toLowerCase()
    normalized[capitalized] = normalizeImageBounds(value)
  }
  return normalized
}

function normalizeBoundsPreservingKeys(bounds: unknown): Record<string, ChainOfferImageBounds> {
  const normalized: Record<string, ChainOfferImageBounds> = {}
  for (const [key, value] of Object.entries(toBoundsRecord(bounds))) {
    normalized[key] = normalizeImageBounds(value)
  }
  return normalized
}

function normalizeChainOfferData(chainOfferData: ChainOfferExport): ChainOfferExport {
  for (const offer of chainOfferData.offers) {
    offer.stateBounds = normalizeStateBoundsKeys(offer.stateBounds) as typeof offer.stateBounds
    if (offer.foreground != null) {
      offer.foreground.stateBounds = normalizeStateBoundsKeys(offer.foreground.stateBounds)
    }
  }

  normalizeHeaderBounds(chainOfferData)
  return chainOfferData
}

function warnMissingImage(filename: string, context: string): void {
  logger.warn(`Missing ${context}: ${filename}`)
}

function normalizeHeaderBounds(chainOfferData: ChainOfferExport): void {
  if (chainOfferData.header == null) return

  chainOfferData.header.stateBounds = normalizeBoundsPreservingKeys(
    chainOfferData.header.stateBounds,
  ) as typeof chainOfferData.header.stateBounds
}

async function readChainOfferExport(runtime: FigmaZipRuntime): Promise<ChainOfferExport> {
  return normalizeChainOfferData(await readFigmaPositionsJson<ChainOfferExport>(runtime.zipContent))
}

async function extractOfferImages(
  runtime: FigmaZipRuntime,
  chainOfferData: ChainOfferExport,
): Promise<ExtractedChainOfferAssets['offerImages']> {
  const groups: Array<FigmaZipImageStateGroup<string, OfferState>> = chainOfferData.offers.map((offer) => ({
    key: offer.offerKey,
    context: `offer ${offer.offerKey}`,
    states: [
      { state: 'Locked', filename: offer.lockedImg },
      { state: 'Unlocked', filename: offer.unlockedImg },
      { state: 'Claimed', filename: offer.claimedImg },
    ],
  }))

  return extractFigmaZipStateImageGroups(runtime, groups, warnMissingImage)
}

async function extractHeaderImages(
  runtime: FigmaZipRuntime,
  chainOfferData: ChainOfferExport,
): Promise<ExtractedChainOfferAssets['headerImages'] | undefined> {
  if (!chainOfferData.header) return undefined

  const images = await extractFigmaZipStateImageSet<HeaderImageState>(
    runtime,
    [
      { state: 'active', filename: chainOfferData.header.activeImg },
      { state: 'success', filename: chainOfferData.header.successImg },
      { state: 'fail', filename: chainOfferData.header.failImg },
    ],
    'header',
    warnMissingImage,
  )

  return images
}

async function extractButtonIcons(
  runtime: FigmaZipRuntime,
  chainOfferData: ChainOfferExport,
): Promise<ExtractedChainOfferAssets['buttonIcons']> {
  const buttonIcons: ExtractedChainOfferAssets['buttonIcons'] = {}
  const groups: Array<FigmaZipImageStateGroup<string, IconButtonState>> = []

  for (const button of chainOfferData.buttons) {
    if (!button.icons) {
      buttonIcons[button.offerKey] = {}
      continue
    }

    groups.push({
      key: button.offerKey,
      context: `button ${button.offerKey}`,
      states: [
        { state: 'default', filename: button.icons.default?.img },
        { state: 'disabled', filename: button.icons.disabled?.img },
        { state: 'hover', filename: button.icons.hover?.img },
        { state: 'claimed', filename: button.icons.claimed?.img },
      ],
    })
  }

  return { ...buttonIcons, ...(await extractFigmaZipStateImageGroups(runtime, groups, warnMissingImage)) }
}

async function extractForegroundImages(
  runtime: FigmaZipRuntime,
  chainOfferData: ChainOfferExport,
): Promise<ExtractedChainOfferAssets['foregroundImages']> {
  const groups: Array<FigmaZipImageStateGroup<string, OfferState>> = []

  for (const offer of chainOfferData.offers) {
    if (!offer.foreground) continue

    groups.push({
      key: offer.offerKey,
      context: `foreground ${offer.offerKey}`,
      states: [
        { state: 'Locked', filename: offer.foreground.lockedImg },
        { state: 'Unlocked', filename: offer.foreground.unlockedImg },
        { state: 'Claimed', filename: offer.foreground.claimedImg },
      ],
    })
  }

  return extractFigmaZipStateImageGroups(runtime, groups, warnMissingImage)
}

async function extractRewardTemplateIcons(
  runtime: FigmaZipRuntime,
  chainOfferData: ChainOfferExport,
): Promise<ExtractedChainOfferAssets['rewardTemplateIcons']> {
  const rewardTemplateIcons: ExtractedChainOfferAssets['rewardTemplateIcons'] = {}

  for (const offer of chainOfferData.offers) {
    if (!offer.rewardTemplates) continue

    rewardTemplateIcons[offer.offerKey] = await extractRewardIconsForOffer(runtime, offer.rewardTemplates)
  }

  return rewardTemplateIcons
}

async function extractRewardIconsForOffer(
  runtime: FigmaZipRuntime,
  rewardTemplates: NonNullable<ChainOfferExport['offers'][number]['rewardTemplates']>,
): Promise<Record<string, string>> {
  const icons: Record<string, string> = {}

  for (const [rewardType, template] of Object.entries(rewardTemplates)) {
    const url = await extractOptionalFigmaZipImage(
      runtime,
      template.icon,
      `reward template ${rewardType}`,
      warnMissingImage,
    )
    if (url != null) icons[rewardType] = url
    else if (rewardType in FALLBACK_REWARD_ICONS) icons[rewardType] = FALLBACK_REWARD_ICONS[rewardType] ?? ''
  }

  return fillMissingRewardFallbacks(icons)
}

function fillMissingRewardFallbacks(icons: Record<string, string>): Record<string, string> {
  for (const [type, fallbackUrl] of Object.entries(FALLBACK_REWARD_ICONS)) {
    if (!(type in icons)) icons[type] = fallbackUrl
  }
  return icons
}

/**
 * Extract a chain offer theme ZIP file and return all assets
 */
export async function extractChainOfferZip(zipFile: File | Blob): Promise<ExtractedChainOfferAssets> {
  return withFigmaZipRuntime(zipFile, async (runtime) => {
    const chainOfferData = await readChainOfferExport(runtime)

    return {
      chainOfferData,
      backgroundImage: await extractOptionalFigmaZipImage(
        runtime,
        chainOfferData.background.exportUrl,
        'background image',
        warnMissingImage,
      ),
      offerImages: await extractOfferImages(runtime, chainOfferData),
      headerImages: await extractHeaderImages(runtime, chainOfferData),
      buttonIcons: await extractButtonIcons(runtime, chainOfferData),
      foregroundImages: await extractForegroundImages(runtime, chainOfferData),
      rewardTemplateIcons: await extractRewardTemplateIcons(runtime, chainOfferData),
    }
  })
}

/**
 * Revoke all blob URLs from extracted assets to prevent memory leaks
 */
export function revokeChainOfferAssets(assets: ExtractedChainOfferAssets): void {
  revokeOptionalUrl(assets.backgroundImage)
  revokeNestedRecordUrls(assets.offerImages)
  revokeRecordUrls(assets.headerImages)
  revokeNestedRecordUrls(assets.buttonIcons)
  revokeNestedRecordUrls(assets.foregroundImages)
  revokeNestedRecordUrls(assets.rewardTemplateIcons)
}
