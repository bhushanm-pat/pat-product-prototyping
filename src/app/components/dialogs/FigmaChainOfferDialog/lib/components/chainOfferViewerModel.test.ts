import { describe, expect, it } from 'vitest'
import type {
  ChainOfferButtonComponent,
  ChainOfferExport,
  Offer,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'
import {
  calculateChainOfferContentBounds,
  calculateChainOfferScale,
  getChainOfferButtonIconData,
  getChainOfferButtonText,
  getHeaderFallbackColor,
  getVisibleChainOfferEntries,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/components/chainOfferViewerModel'

const buttonStyle = {
  frame: {
    borderRadius: 0,
    backgroundFill: { type: 'solid' as const, color: '#fff' },
    isAutolayout: false,
    w: 160,
    h: 60,
    dimensions: { width: 160, height: 60 },
    padding: { vertical: 0, horizontal: 0 },
    dropShadows: [],
  },
  text: { fontSize: 14, color: '#000' },
}

function offer(offerKey: string): Offer {
  return {
    offerKey,
    stateBounds: {
      Locked: { x: 50, y: 50, w: 100, h: 80 },
      Unlocked: { x: 60, y: 60, w: 120, h: 90 },
      Claimed: { x: 70, y: 70, w: 130, h: 100 },
    },
    lockedImg: '',
    unlockedImg: '',
    claimedImg: '',
  }
}

function button(offerKey: string): ChainOfferButtonComponent {
  return {
    offerKey,
    position: { x: 320, y: 430 },
    stateStyles: {
      default: buttonStyle,
      disabled: buttonStyle,
      hover: buttonStyle,
      active: buttonStyle,
      claimed: buttonStyle,
    },
    icons: {
      default: { img: 'default.svg', bounds: { x: 1, y: 2, width: 3, height: 4 } },
      hover: { img: 'hover.svg', bounds: { x: 5, y: 6, width: 7, height: 8 } },
    },
  }
}

const chainOfferData: ChainOfferExport = {
  chainOfferId: 'chain',
  frameSize: { width: 300, height: 400 },
  background: { exportUrl: '' },
  offers: [offer('a'), offer('b')],
  buttons: [button('a')],
  header: {
    stateBounds: {
      active: { x: 150, y: -20, w: 200, h: 80 },
      success: { x: 150, y: -20, w: 200, h: 80 },
      fail: { x: 150, y: -20, w: 200, h: 80 },
    },
    activeImg: '',
    successImg: '',
    failImg: '',
  },
  exportedAt: '',
  metadata: { version: '1' },
}

describe('chainOfferViewerModel', () => {
  it('calculates width-based scale and filters entries by external states', () => {
    expect(calculateChainOfferScale({ width: 400, height: 800 }, { width: 200, height: 999 })).toEqual({
      scale: 0.5,
      scaledWidth: 200,
      scaledHeight: 400,
    })

    expect(
      getVisibleChainOfferEntries(chainOfferData.offers, { b: 'Unlocked' }).map((entry) => entry.offerKey),
    ).toEqual(['b'])
  })

  it('calculates content bounds including overflow', () => {
    expect(
      calculateChainOfferContentBounds(chainOfferData, chainOfferData.offers, chainOfferData.buttons, {}, 'active', 1),
    ).toEqual({
      minX: 0,
      minY: -60,
      maxX: 400,
      maxY: 460,
      width: 400,
      height: 520,
    })
  })

  it('resolves header fallback colors and button labels', () => {
    expect(getHeaderFallbackColor('success')).toBe('oklch(from var(--color-success) l c h / 0.9)')
    expect(getChainOfferButtonText('Locked', 'a')).toBe('LOCKED')
    expect(getChainOfferButtonText('Unlocked', 'a', { a: '$9.99' })).toBe('$9.99')
    expect(getChainOfferButtonText('Claimed', 'a')).toBe('CLAIMED')
  })

  it('uses default icons for active buttons and state icons otherwise', () => {
    expect(getChainOfferButtonIconData('a', 'active', { a: { default: '/default.svg' } }, button('a').icons)).toEqual({
      url: '/default.svg',
      bounds: { x: 1, y: 2, width: 3, height: 4 },
    })
    expect(getChainOfferButtonIconData('a', 'hover', { a: { hover: '/hover.svg' } }, button('a').icons)).toEqual({
      url: '/hover.svg',
      bounds: { x: 5, y: 6, width: 7, height: 8 },
    })
  })
})
