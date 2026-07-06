import { describe, expect, it } from 'vitest'
import type {
  DropShadow as FigmaWheelDropShadow,
  Fill as FigmaWheelFill,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { dropShadowsToCSS, fillToCSS } from '@/app/components/dialogs/shared/figmaStyleCss'
import type {
  DropShadow as RewardContentDropShadow,
  Fill as RewardContentFill,
} from '@/app/components/dialogs/WheelOfFortuneDialog/RewardContent/types'

const figmaWheelGradientFill = {
  type: 'gradient',
  gradient: {
    type: 'linear',
    rotation: 45,
    stops: [
      { color: '#fff', position: 0 },
      { color: '#000', position: 1 },
    ],
    transform: [
      [1, 0, 0],
      [0, 1, 0],
    ],
  },
} as const satisfies FigmaWheelFill

const rewardContentGradientFill = {
  type: 'gradient',
  gradient: {
    type: 'linear',
    rotation: 135,
    stops: [
      { color: '#abc', position: 0.25 },
      { color: '#def', position: 0.75 },
    ],
  },
} as const satisfies RewardContentFill

describe('figmaStyleCss', () => {
  it('converts structural fill shapes from both Figma reward modules', () => {
    expect(fillToCSS({ type: 'solid', color: '#123456' } satisfies RewardContentFill)).toBe('#123456')
    expect(fillToCSS(figmaWheelGradientFill)).toBe('linear-gradient(45deg, #fff 0%, #000 100%)')
    expect(fillToCSS(rewardContentGradientFill)).toBe('linear-gradient(135deg, #abc 25%, #def 75%)')
    expect(fillToCSS(undefined)).toBeNull()
  })

  it('converts structural drop shadow shapes and defaults missing spread to zero', () => {
    const figmaWheelShadow = { x: 1, y: 2, blur: 3, color: '#000' } satisfies FigmaWheelDropShadow
    const rewardContentShadow = {
      x: 4,
      y: 5,
      blur: 6,
      spread: 7,
      color: '#111',
    } satisfies RewardContentDropShadow

    expect(dropShadowsToCSS([figmaWheelShadow, rewardContentShadow])).toBe('1px 2px 3px 0px #000, 4px 5px 6px 7px #111')
    expect(dropShadowsToCSS([])).toBeNull()
    expect(dropShadowsToCSS(undefined)).toBeNull()
  })
})
