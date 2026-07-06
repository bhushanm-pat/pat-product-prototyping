import { describe, expect, it } from 'vitest'

import type { FigmaTheme } from '../model/types'
import {
  isFigmaThemeEmpty,
  isMapTypeParamsEmpty,
  liveFigmaJsonError,
  mergeFigmaThemePatch,
  subtitleForFeatureKey,
} from './ImagesThemeTab.model'

const EMPTY_THEME: FigmaTheme = {
  configJson: null,
  backgroundImage: null,
  headerImages: { active: null, success: null, fail: null },
}

describe('ChainOffer ImagesThemeTab model', () => {
  it('returns feature-specific subtitles', () => {
    expect(subtitleForFeatureKey('dynamic_figma')).toBe(
      'Pick a Dynamic Figma theme. Theme images and positions JSON live on the theme record itself.',
    )
    expect(subtitleForFeatureKey('figma')).toBe(
      'Provide background and header artwork plus a Positions JSON export from Figma.',
    )
    expect(subtitleForFeatureKey('list')).toBe('Provide any optional artwork.')
  })

  it('detects empty map-type params', () => {
    expect(isMapTypeParamsEmpty({})).toBe(true)
    expect(isMapTypeParamsEmpty({ mapListHeader: { stringValue: 'Starter map' } })).toBe(false)
    expect(isMapTypeParamsEmpty({ mapListItemBackgrounds: { listValue: [] } })).toBe(false)
  })

  it('merges figma theme patches and nulls fully empty themes', () => {
    expect(mergeFigmaThemePatch(null, { backgroundImage: '/map.webp' })).toEqual({
      ...EMPTY_THEME,
      backgroundImage: '/map.webp',
    })
    expect(mergeFigmaThemePatch({ ...EMPTY_THEME, backgroundImage: '/map.webp' }, { backgroundImage: null })).toBeNull()
    expect(isFigmaThemeEmpty(EMPTY_THEME)).toBe(true)
  })

  it('surfaces prod copy for invalid live figma JSON', () => {
    expect(liveFigmaJsonError('{bad')).toBe('Invalid JSON syntax. Please check your input.')
  })
})
