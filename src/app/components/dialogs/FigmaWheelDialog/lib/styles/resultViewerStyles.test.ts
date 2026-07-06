import { describe, expect, it } from 'vitest'
import {
  getBackgroundStyle,
  getButtonStateStyle,
  getPrizeTextStyle,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/styles/resultViewerStyles'
import type { RewardsButtonStyle } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'

const gradientFill = {
  type: 'gradient' as const,
  gradient: {
    type: 'linear' as const,
    rotation: 45,
    stops: [
      { color: '#fff', position: 0 },
      { color: '#000', position: 1 },
    ],
  },
}

describe('resultViewerStyles', () => {
  it('builds gradient text and boxed background styles', () => {
    expect(getPrizeTextStyle({ fill: gradientFill, stroke: { width: 1, color: '#111' } })).toEqual({
      background: 'linear-gradient(45deg, #fff 0%, #000 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      WebkitTextStroke: '1px #111',
    })

    expect(
      getBackgroundStyle({
        borderRadius: 8,
        backgroundFill: { type: 'solid', color: '#fafafa' },
        dropShadows: [{ x: 1, y: 2, blur: 3, spread: 4, color: '#222' }],
        stroke: { width: 2, color: '#333' },
      }),
    ).toEqual({
      borderRadius: '8px',
      background: '#fafafa',
      boxShadow: '1px 2px 3px 4px #222',
      border: '2px solid #333',
    })
  })

  it('builds themed button state styles', () => {
    const stateStyle: RewardsButtonStyle = {
      frame: {
        borderRadius: 10,
        backgroundFill: { type: 'solid', color: '#fff' },
        dropShadows: [],
        stroke: { width: 1, color: '#222' },
        padding: { vertical: 12, horizontal: 24 },
      },
      text: {
        color: '#111',
        fontSize: 16,
        fontWeight: 700,
        lineHeightPx: 18,
      },
    }

    expect(getButtonStateStyle(stateStyle)).toEqual({
      padding: '12px 24px',
      lineHeight: '18px',
      borderRadius: '10px',
      background: '#fff',
      border: '1px solid #222',
      color: '#111',
      fontSize: '16px',
      fontWeight: 700,
    })
  })
})
