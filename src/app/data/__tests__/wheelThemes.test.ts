import { describe, expect, it } from 'vitest'
import { DEFAULT_THEME, FIGMA_WHEEL_THEME, getAvailableThemeCodes, getWheelTheme } from '@/app/data/wheelThemes'

describe('wheelThemes registry', () => {
  it('keeps the legacy registry and default resolver on PlayFame themes', () => {
    expect(getWheelTheme()).toBe(DEFAULT_THEME)
    expect(getWheelTheme('missing_theme')).toBe(DEFAULT_THEME)
  })

  it('resolves PlayFame-only themes for PlayFame and falls back for MegaBonanza-family brands', () => {
    const megaBonanzaDefault = getWheelTheme('default', 'megabonanza')

    expect(getWheelTheme('playfame_birthday', 'playfame').code).toBe('playfame_birthday')
    expect(getWheelTheme('playfame_birthday', 'megabonanza')).toBe(megaBonanzaDefault)
    expect(getWheelTheme('playfame_birthday', 'jackpota')).toBe(getWheelTheme('default', 'jackpota'))
  })

  it('keeps Figma available to every brand family', () => {
    expect(getWheelTheme('figma_wheel', 'playfame')).toBe(FIGMA_WHEEL_THEME)
    expect(getWheelTheme('figma_wheel', 'megabonanza')).toBe(FIGMA_WHEEL_THEME)
    expect(getWheelTheme('figma_wheel', 'ace')).toBe(FIGMA_WHEEL_THEME)
  })

  it('returns brand-specific available theme codes', () => {
    expect(getAvailableThemeCodes('playfame')).toEqual(['default', 'loyalty_wheel', 'playfame_birthday', 'figma_wheel'])

    const megaBonanzaCodes = ['default', 'loyalty_wheel', 'figma_wheel']

    expect(getAvailableThemeCodes('megabonanza')).toEqual(megaBonanzaCodes)
    expect(getAvailableThemeCodes('jackpota')).toEqual(megaBonanzaCodes)
    expect(getAvailableThemeCodes('spindoo')).toEqual(megaBonanzaCodes)
    expect(getAvailableThemeCodes('ace')).toEqual(megaBonanzaCodes)
  })
})
