import { describe, expect, it } from 'vitest'
import {
  calculateLotteryScale,
  getIconButtonBounds,
  getLotteryPrizeText,
  getNextGoldenTicketText,
  getNextTicketText,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/components/lotteryViewerModel'

describe('lotteryViewerModel', () => {
  it('calculates width-based lottery scale', () => {
    expect(calculateLotteryScale({ width: 500, height: 1000 }, { width: 250, height: 900 })).toEqual({
      scale: 0.5,
      scaledWidth: 250,
      scaledHeight: 500,
    })
  })

  it('formats prize and ticket progress labels', () => {
    expect(getLotteryPrizeText('active', 'SC', 12500)).toBe('FREE SC 12.5k')
    expect(getLotteryPrizeText('fail', 'SC', 12500)).toBe('No Win')
    expect(getNextTicketText(0.428)).toBe('Next: 42%')
    expect(getNextGoldenTicketText(17, 5)).toBe('2/5 Tickets')
  })

  it('calculates scaled icon button bounds', () => {
    expect(getIconButtonBounds({ x: 100, y: 80 }, { w: 20, h: 10 }, 2)).toEqual({
      left: 180,
      top: 150,
      width: 40,
      height: 20,
    })
    expect(getIconButtonBounds(undefined, { w: 20, h: 10 }, 2)).toBeNull()
  })
})
