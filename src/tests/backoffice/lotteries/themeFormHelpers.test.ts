import { describe, expect, it } from 'vitest'
import { lotteryThemes } from '@/backoffice/data'
import {
  STANDARD_FILENAME_FIELDS,
  STANDARD_FILENAMES,
  autoFillThemeAssetUrls,
  getEmptyThemeFormData,
  isValidJson,
  isValidUrl,
  themeToFormData,
} from '@/backoffice/components/pages/lotteries/themes/themeFormHelpers'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

describe('themeFormHelpers', () => {
  it('validates JSON inputs while allowing empty draft values', () => {
    expect(isValidJson('')).toBe(true)
    expect(isValidJson('{"layout":[1,2,3]}')).toBe(true)
    expect(isValidJson('{bad json')).toBe(false)
  })

  it('validates absolute and relative asset URLs', () => {
    expect(isValidUrl('')).toBe(true)
    expect(isValidUrl('https://cdn.example.com/theme.webp')).toBe(true)
    expect(isValidUrl('/assets/theme.webp')).toBe(true)
    expect(isValidUrl('not a url')).toBe(false)
  })

  it('builds empty theme form defaults', () => {
    const form = getEmptyThemeFormData()

    expect({
      id: form.id,
      name: form.name,
      positionsJson: form.positionsJson,
      baseUrl: form.baseUrl,
      activeBackgroundUrl: form.activeBackgroundUrl,
      particle3Url: form.particle3Url,
    }).toEqual({
      id: null,
      name: '',
      positionsJson: '',
      baseUrl: '',
      activeBackgroundUrl: '',
      particle3Url: '',
    })
  })

  it('auto-fills every standard theme asset URL from the base URL', () => {
    const form = {
      ...getEmptyThemeFormData(),
      baseUrl: 'https://cdn.example.com/assets/theme',
      name: 'Theme name',
    }
    const filled = autoFillThemeAssetUrls(form)

    expect(STANDARD_FILENAME_FIELDS).toHaveLength(Object.keys(STANDARD_FILENAMES).length)
    expect(filled.name).toBe('Theme name')
    expect(filled.baseUrl).toBe(form.baseUrl)
    expect(filled.activeBackgroundUrl).toBe('https://cdn.example.com/assets/theme/active_background.webp')
    expect(filled.modalCloseUrl).toBe('https://cdn.example.com/assets/theme/modal-close.webp')
    expect(filled.particle3Url).toBe('https://cdn.example.com/assets/theme/particle3.webp')
  })

  it('maps nullable theme assets to editable form strings', () => {
    const baseTheme = first(lotteryThemes, 'lotteryTheme')
    const form = themeToFormData({
      ...baseTheme,
      themeAssetsBaseUrl: null,
      activeBackgroundUrl: null,
      modalCloseUrl: '/modal-close.webp',
    })

    expect({
      id: form.id,
      name: form.name,
      positionsJson: form.positionsJson,
      baseUrl: form.baseUrl,
      activeBackgroundUrl: form.activeBackgroundUrl,
      modalCloseUrl: form.modalCloseUrl,
    }).toEqual({
      id: baseTheme.id,
      name: baseTheme.name,
      positionsJson: baseTheme.positionsJson,
      baseUrl: '',
      activeBackgroundUrl: '',
      modalCloseUrl: '/modal-close.webp',
    })
  })
})
