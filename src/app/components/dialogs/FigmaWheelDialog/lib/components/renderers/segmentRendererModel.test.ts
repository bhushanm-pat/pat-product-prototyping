import { describe, expect, it } from 'vitest'
import type { Prize, PrizeTableItem } from '@/app/types/random-reward'
import {
  fillToSvgPaint,
  formatPrizeValue,
  generateSegmentPath,
  getIconUrl,
  getSegmentContent,
  getSegmentKinds,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/components/renderers/segmentRendererModel'

function prize(featureKey: Prize['featureKey'], data: Prize['data'] = {}): Prize {
  return { code: featureKey, featureKey, data }
}

function item(code: string, prizes: Prize[]): PrizeTableItem {
  return { code, name: code, rank: 0, probability: 1, prizes }
}

describe('segmentRendererModel', () => {
  it('formats compact prize values', () => {
    expect(formatPrizeValue(999)).toBe('999')
    expect(formatPrizeValue(1500)).toBe('1.5K')
    expect(formatPrizeValue(1000000)).toBe('1M')
  })

  it('maps prize table items to visual segment kinds', () => {
    expect(
      getSegmentKinds([
        item('no-win', [prize('no_win')]),
        item('purchase', [prize('purchase_offer')]),
        item('gc', [prize('gc')]),
        item('sc', [prize('sc')]),
      ]),
    ).toEqual(['nowin', 'jackpot', 'odd', 'even'])
  })

  it('builds content for no-win, purchase, xp, and multi-prize segments', () => {
    expect(getSegmentContent([prize('no_win')]).lines.map((line) => line.text)).toEqual(['NO', 'WIN'])

    expect(
      getSegmentContent(
        [prize('purchase_offer', { purchaseOfferInfo: { offerTemplateCode: 'offer', discount: 25 } })],
        {
          purchase: '/purchase.svg',
        },
      ),
    ).toEqual({
      lines: [
        { text: '25%', type: 'value' },
        { text: '', type: 'label' },
      ],
      icons: [undefined, { type: 'purchase_offer', iconUrl: '/purchase.svg' }],
      layout: 'icon-text',
    })

    expect(getSegmentContent([prize('xp_variant', { xpAmount: 1250, iconUrlLg: '/xp-lg.svg' })])).toEqual({
      lines: [
        { text: '', type: 'label' },
        { text: '1.3K', type: 'value' },
      ],
      icons: [{ type: 'xp_variant', iconUrl: '/xp-lg.svg' }, undefined],
      layout: 'icon-text',
    })

    expect(
      getSegmentContent([
        prize('gc', { gcAmount: 1000 }),
        prize('sc', { scAmount: 5 }),
        prize('free_spin', { freeSpinsPrizeInfo: { bonusCode: 'b', productCode: 'p', count: 10 } }),
      ]).lines,
    ).toEqual([
      { text: '5 SC', type: 'value' },
      { text: '10 FS', type: 'value' },
    ])
  })

  it('resolves icon URLs from content data and prize icon assets', () => {
    expect(getIconUrl({ type: 'gc' }, { gc: '/gc.svg' })).toBe('/gc.svg')
    expect(getIconUrl({ type: 'xp_variant', prize: prize('xp_variant', { iconUrlSm: '/xp-sm.svg' }) })).toBe(
      '/xp-sm.svg',
    )
  })

  it('converts fills and builds segment paths', () => {
    expect(fillToSvgPaint({ type: 'solid', color: '#fff' }, 'g')).toBe('#fff')
    expect(fillToSvgPaint({ type: 'gradient', gradient: { type: 'linear', rotation: 0, stops: [] } }, 'g')).toBe(
      'url(#g)',
    )
    expect(fillToSvgPaint(undefined, 'g')).toBe('transparent')
    expect(generateSegmentPath(0, 0, 10, 0, Math.PI / 2, 0)).toContain('A 10 10 0 0 1')
  })
})
