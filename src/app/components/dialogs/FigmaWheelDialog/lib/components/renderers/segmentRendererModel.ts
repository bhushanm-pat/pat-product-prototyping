import type { Prize, PrizeTableItem } from '@/app/types/random-reward'
import type { Fill, WheelSegmentKind } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import type { SegmentContent, SegmentContentIcon, TextSizingConfig } from './segmentTypes'

export interface PrizeIconUrls {
  gc?: string
  sc?: string
  purchase?: string
}

const SEGMENT_GAP_DEGREES = 0.75
const SEGMENT_GAP_RADIANS = (SEGMENT_GAP_DEGREES * Math.PI) / 180

/** Default text sizing ratios used when placing reward content inside a wheel segment. */
export const DEFAULT_TEXT_SIZING_CONFIG: Omit<TextSizingConfig, 'baseFontSize'> & { baseFontSize: number } = {
  baseFontSize: 0,
  charWidthRatio: 0.52,
  iconSizeRatio: 1.6,
  gapRatio: 0.15,
  minScaleFactor: 0.7,
}

const PRIZE_DESIRABILITY_ORDER: Record<string, number> = {
  sc: 6,
  xp_variant: 5,
  free_spin: 4,
  gc: 3,
  purchase_offer: 2,
  no_win: 1,
}

function createEmptySegmentContent(): SegmentContent {
  return {
    lines: [],
    icons: [],
    layout: 'text-only',
  }
}

function getVisiblePrizes(prizes: Prize[]): Prize[] {
  return [...prizes]
    .sort((a, b) => (PRIZE_DESIRABILITY_ORDER[b.featureKey] ?? 0) - (PRIZE_DESIRABILITY_ORDER[a.featureKey] ?? 0))
    .slice(0, 2)
}

function getOnlyVisiblePrize(visiblePrizes: Prize[], featureKey: Prize['featureKey']): Prize | null {
  if (visiblePrizes.length !== 1) return null
  const prize = visiblePrizes[0]
  return prize?.featureKey === featureKey ? prize : null
}

function createNoWinContent(visiblePrizes: Prize[]): SegmentContent | null {
  if (!visiblePrizes.some((prize) => prize.featureKey === 'no_win')) return null

  return {
    lines: [
      { text: 'NO', type: 'label' },
      { text: 'WIN', type: 'label' },
    ],
    icons: [undefined, undefined],
    layout: 'text-only',
  }
}

function createPurchaseOfferContent(visiblePrizes: Prize[], prizeIcons?: PrizeIconUrls): SegmentContent | null {
  const offerPrize = visiblePrizes.find((prize) => prize.featureKey === 'purchase_offer')
  if (!offerPrize) return null

  return {
    lines: [
      { text: `${String(offerPrize.data?.purchaseOfferInfo?.discount ?? 0)}%`, type: 'value' },
      { text: '', type: 'label' },
    ],
    icons: [undefined, { type: 'purchase_offer', iconUrl: prizeIcons?.purchase }],
    layout: 'icon-text',
  }
}

function createSingleGcContent(visiblePrizes: Prize[]): SegmentContent | null {
  const gcPrize = getOnlyVisiblePrize(visiblePrizes, 'gc')
  if (!gcPrize) return null

  return {
    lines: [
      { text: formatPrizeValue(gcPrize.data?.gcAmount ?? 0), type: 'value' },
      { text: 'GC', type: 'label' },
    ],
    icons: [undefined, undefined],
    layout: 'text-only',
  }
}

function createSingleScContent(visiblePrizes: Prize[]): SegmentContent | null {
  const scPrize = getOnlyVisiblePrize(visiblePrizes, 'sc')
  if (!scPrize) return null

  return {
    lines: [
      { text: formatPrizeValue(scPrize.data?.scAmount ?? 0), type: 'value' },
      { text: 'SC', type: 'label' },
    ],
    icons: [undefined, undefined],
    layout: 'text-only',
  }
}

function createSingleFreeSpinContent(visiblePrizes: Prize[]): SegmentContent | null {
  const freeSpinPrize = getOnlyVisiblePrize(visiblePrizes, 'free_spin')
  if (!freeSpinPrize) return null

  return {
    lines: [
      { text: `${String(freeSpinPrize.data?.freeSpinsPrizeInfo?.count ?? 0)} FREE`, type: 'value' },
      { text: 'SPINS', type: 'label' },
    ],
    icons: [undefined, undefined],
    layout: 'text-only',
  }
}

function createSingleXpContent(visiblePrizes: Prize[]): SegmentContent | null {
  const xpPrize = getOnlyVisiblePrize(visiblePrizes, 'xp_variant')
  if (!xpPrize) return null

  return {
    lines: [
      { text: '', type: 'label' },
      { text: formatPrizeValue(xpPrize.data?.xpAmount ?? 0), type: 'value' },
    ],
    icons: [{ type: 'xp_variant', iconUrl: xpPrize.data?.iconUrlLg || xpPrize.data?.iconUrlSm }, undefined],
    layout: 'icon-text',
  }
}

function createSinglePrizeContent(visiblePrizes: Prize[]): SegmentContent | null {
  return (
    createSingleGcContent(visiblePrizes) ??
    createSingleScContent(visiblePrizes) ??
    createSingleFreeSpinContent(visiblePrizes) ??
    createSingleXpContent(visiblePrizes)
  )
}

function appendMultiPrizeLine(result: SegmentContent, prize: Prize): void {
  switch (prize.featureKey) {
    case 'sc':
      result.lines.push({ text: `${formatPrizeValue(prize.data?.scAmount ?? 0)} SC`, type: 'value' })
      result.icons.push(undefined)
      break
    case 'gc':
      result.lines.push({ text: `${formatPrizeValue(prize.data?.gcAmount ?? 0)} GC`, type: 'value' })
      result.icons.push(undefined)
      break
    case 'xp_variant':
      result.lines.push({ text: `${formatPrizeValue(prize.data?.xpAmount ?? 0)} XP`, type: 'value' })
      result.icons.push(undefined)
      break
    case 'free_spin':
      result.lines.push({ text: `${String(prize.data?.freeSpinsPrizeInfo?.count ?? 0)} FS`, type: 'value' })
      result.icons.push(undefined)
      break
    case 'collectible_pack':
      result.lines.push({ text: 'PACK', type: 'value' })
      result.icons.push(undefined)
      break
    case 'avatar_frame':
      result.lines.push({ text: 'FRAME', type: 'value' })
      result.icons.push(undefined)
      break
  }
}

function createMultiPrizeContent(visiblePrizes: Prize[]): SegmentContent {
  const result = createEmptySegmentContent()
  visiblePrizes.forEach((prize) => {
    appendMultiPrizeLine(result, prize)
  })
  return result
}

/** Returns the visual segment kind implied by a prize table item. */
export function getSegmentKind(prizeItem?: PrizeTableItem): WheelSegmentKind {
  if (!prizeItem || prizeItem.prizes.length === 0) return 'odd'

  const firstPrize = prizeItem.prizes[0]
  if (!firstPrize) return 'odd'
  if (firstPrize.featureKey === 'no_win') return 'nowin'
  if (firstPrize.featureKey === 'purchase_offer') return 'jackpot'

  return 'odd'
}

/** Returns visual segment kinds, alternating normal prize segments by position. */
export function getSegmentKinds(prizeItems: PrizeTableItem[]): WheelSegmentKind[] {
  return prizeItems.map((item, index) => {
    const prizeKind = getSegmentKind(item)
    if (prizeKind === 'nowin' || prizeKind === 'jackpot') return prizeKind
    return index % 2 === 0 ? 'odd' : 'even'
  })
}

/** Formats large prize values with compact K/M suffixes. */
export function formatPrizeValue(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`.replace('.0M', 'M')
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`.replace('.0K', 'K')
  }
  return value.toString()
}

/** Builds the text/icon content rendered inside one wheel segment. */
export function getSegmentContent(prizes: Prize[], prizeIcons?: PrizeIconUrls): SegmentContent {
  if (prizes.length === 0) return createEmptySegmentContent()

  const visiblePrizes = getVisiblePrizes(prizes)

  return (
    createNoWinContent(visiblePrizes) ??
    createPurchaseOfferContent(visiblePrizes, prizeIcons) ??
    createSinglePrizeContent(visiblePrizes) ??
    createMultiPrizeContent(visiblePrizes)
  )
}

/** Resolves the URL for a segment content icon. */
export function getIconUrl(iconData: SegmentContentIcon | undefined, prizeIcons?: PrizeIconUrls): string | undefined {
  if (!iconData) return undefined

  switch (iconData.type) {
    case 'gc':
      return prizeIcons?.gc
    case 'sc':
      return prizeIcons?.sc
    case 'purchase_offer':
      return prizeIcons?.purchase
    case 'xp_variant':
      if (iconData.iconUrl) return iconData.iconUrl
      if (iconData.prize?.featureKey === 'xp_variant') {
        return iconData.prize.data?.iconUrlLg || iconData.prize.data?.iconUrlSm
      }
      return undefined
    default:
      return iconData.iconUrl
  }
}

/** Converts a Figma fill to a CSS/SVG paint value. */
export function fillToSvgPaint(fill: Fill | undefined, gradientId: string): string {
  if (!fill) return 'transparent'
  if (fill.type === 'solid' && fill.color) return fill.color
  if (fill.type === 'gradient') return `url(#${gradientId})`
  return 'transparent'
}

/** Builds the SVG path for a pie segment with a production-matched gap. */
export function generateSegmentPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  gapRadians: number = SEGMENT_GAP_RADIANS,
): string {
  const adjustedStart = startAngle + gapRadians
  const adjustedEnd = endAngle - gapRadians

  const x1 = cx + radius * Math.cos(adjustedStart)
  const y1 = cy + radius * Math.sin(adjustedStart)
  const x2 = cx + radius * Math.cos(adjustedEnd)
  const y2 = cy + radius * Math.sin(adjustedEnd)
  const largeArc = adjustedEnd - adjustedStart > Math.PI ? 1 : 0

  return `M ${String(cx)} ${String(cy)} L ${String(x1)} ${String(y1)} A ${String(radius)} ${String(radius)} 0 ${String(largeArc)} 1 ${String(x2)} ${String(y2)} Z`
}
