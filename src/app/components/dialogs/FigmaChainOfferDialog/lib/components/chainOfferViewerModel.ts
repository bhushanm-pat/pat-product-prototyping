import type { ButtonState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import {
  calculateWidthFitScale,
  type DialogSize,
  type ScaledDialogSize,
} from '@/app/components/dialogs/shared/dialogLayout'
import type { ChainOfferButtonComponent, ChainOfferExport, HeaderState, Offer, OfferState } from '../types'

export interface ChainOfferContentBounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
  width: number
  height: number
}

export interface ChainOfferButtonIconData {
  url: string
  bounds: { x: number; y: number; width: number; height: number }
}

const HEADER_FALLBACK_COLORS = {
  active: 'oklch(from var(--color-info) l c h / 0.9)',
  success: 'oklch(from var(--color-success) l c h / 0.9)',
  fail: 'oklch(from var(--color-error) l c h / 0.9)',
} as const satisfies Record<HeaderState, string>

/** Calculates responsive scaling for a chain-offer visual extent. */
export function calculateChainOfferScale(originalSize: DialogSize, targetSize: DialogSize): ScaledDialogSize {
  return calculateWidthFitScale(originalSize, targetSize)
}

/** Filters offer-keyed theme entries to entries present in external simulator state. */
export function getVisibleChainOfferEntries<T extends { offerKey: string }>(
  entries: readonly T[],
  externalOfferStates?: Record<string, OfferState>,
): T[] {
  if (!externalOfferStates) return [...entries]
  return entries.filter((entry) => entry.offerKey in externalOfferStates)
}

/** Calculates content bounds including overflow from offers, header, timer, and buttons. */
export function calculateChainOfferContentBounds(
  chainOfferData: ChainOfferExport,
  offers: readonly Offer[],
  buttons: readonly ChainOfferButtonComponent[],
  offerStates: Record<string, OfferState>,
  headerState: HeaderState,
  scale: number,
): ChainOfferContentBounds {
  let minX = 0
  let minY = 0
  let maxX = chainOfferData.frameSize.width * scale
  let maxY = chainOfferData.frameSize.height * scale

  const expandBounds = (x: number, y: number, w: number, h: number) => {
    const halfW = (w * scale) / 2
    const halfH = (h * scale) / 2
    const centerX = x * scale
    const centerY = y * scale

    minX = Math.min(minX, centerX - halfW)
    minY = Math.min(minY, centerY - halfH)
    maxX = Math.max(maxX, centerX + halfW)
    maxY = Math.max(maxY, centerY + halfH)
  }

  for (const offer of offers) {
    const state = offerStates[offer.offerKey] ?? 'Locked'
    const bounds = offer.stateBounds[state]
    expandBounds(bounds.x, bounds.y, bounds.w, bounds.h)
  }

  if (chainOfferData.header) {
    const bounds = chainOfferData.header.stateBounds[headerState]
    expandBounds(bounds.x, bounds.y, bounds.w, bounds.h)
  }

  if (chainOfferData.timer) {
    const { position, dimensions } = chainOfferData.timer
    expandBounds(position.x, position.y, dimensions.width, dimensions.height)
  }

  for (const button of buttons) {
    const style = button.stateStyles.default
    const width = style.frame.dimensions?.width ?? 160
    const height = style.frame.dimensions?.height ?? 60
    expandBounds(button.position.x, button.position.y, width, height)
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

/** Returns the CSS fallback color for a chain-offer header state. */
export function getHeaderFallbackColor(state: HeaderState): string {
  return HEADER_FALLBACK_COLORS[state]
}

/** Returns the button text for an offer state, including external purchase labels. */
export function getChainOfferButtonText(
  offerState: OfferState,
  offerKey: string,
  externalButtonLabels?: Record<string, string>,
): string {
  switch (offerState) {
    case 'Locked':
      return 'LOCKED'
    case 'Unlocked':
      return externalButtonLabels?.[offerKey] ?? 'CLAIM'
    case 'Claimed':
      return 'CLAIMED'
  }
}

/** Returns the configured icon for a button state. Active buttons reuse the default icon. */
export function getChainOfferButtonIconData(
  offerKey: string,
  currentState: ButtonState,
  buttonIcons: Record<string, { default?: string; disabled?: string; hover?: string; claimed?: string }>,
  iconConfig: ChainOfferButtonComponent['icons'],
): ChainOfferButtonIconData | undefined {
  if (!iconConfig) return undefined

  const iconKey = currentState === 'active' ? 'default' : currentState
  const iconUrl = buttonIcons[offerKey]?.[iconKey]
  const iconBounds = iconConfig[iconKey]?.bounds
  if (!iconUrl || !iconBounds) return undefined

  return { url: iconUrl, bounds: iconBounds }
}
