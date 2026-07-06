import { describe, expect, it } from 'vitest'
import type {
  LoyaltyPlacement,
  PlacementTemplateOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import {
  buildPlacementRows,
  firstThemeForRow,
  hasPlacementError,
  placementSubtitle,
  themeOptionsFor,
  togglePlacement,
  updatePlacement,
} from '../PlacementsTab.model'

const homeTemplate: PlacementTemplateOption = {
  id: 10,
  type: 'home_page',
  name: 'Home page',
  featureId: 'loyalty-home',
  themes: ['gold_default', 'silver_alt'],
}

const lobbyTemplate: PlacementTemplateOption = {
  id: 11,
  type: 'lobby',
  name: 'Lobby',
  featureId: null,
  themes: [],
}

const activeHome: LoyaltyPlacement = { placementTemplateId: 10, theme: 'gold_default' }
const unknownActive: LoyaltyPlacement = { placementTemplateId: 99, theme: 'legacy_theme' }

describe('PlacementsTab model', () => {
  it('builds catalog rows and preserves active rows missing from the current catalog', () => {
    const rows = buildPlacementRows([homeTemplate, lobbyTemplate], [activeHome, unknownActive])

    expect(rows.map((row) => row.rowKey)).toEqual(['template:10', 'template:11', 'unknown:99'])
    expect(rows[0]?.activeIndex).toBe(0)
    expect(rows[2]).toMatchObject({
      unknown: true,
      name: 'Unknown placement 99',
      themes: ['legacy_theme'],
      activeIndex: 1,
    })
  })

  it('toggles placements with the row default theme and removes by template id', () => {
    const [homeRow] = buildPlacementRows([homeTemplate], [])

    expect(togglePlacement([], homeRow!, true)).toEqual([{ placementTemplateId: 10, theme: 'gold_default' }])
    expect(togglePlacement([activeHome], homeRow!, false)).toEqual([])
  })

  it('updates placement rows by active array index', () => {
    expect(updatePlacement([activeHome, unknownActive], 1, { theme: 'recovered' })).toEqual([
      activeHome,
      { placementTemplateId: 99, theme: 'recovered' },
    ])
  })

  it('adds the saved active theme to options when the catalog no longer includes it', () => {
    const [row] = buildPlacementRows([homeTemplate], [{ placementTemplateId: 10, theme: 'legacy_theme' }])

    expect(firstThemeForRow(row!)).toBe('gold_default')
    expect(themeOptionsFor(row!)).toEqual([
      { value: 'gold_default', label: 'Gold Default' },
      { value: 'silver_alt', label: 'Silver Alt' },
      { value: 'legacy_theme', label: 'Legacy Theme' },
    ])
  })

  it('formats subtitles and detects row errors', () => {
    const [row] = buildPlacementRows([homeTemplate], [])

    expect(placementSubtitle(row!)).toBe('Home Page · loyalty-home')
    expect(hasPlacementError({ theme: 'Required' })).toBe(true)
    expect(hasPlacementError({})).toBe(false)
  })
})
