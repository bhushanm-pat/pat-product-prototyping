import { describe, expect, it } from 'vitest'
import type {
  Placement,
  PlacementTheme,
  PlacementType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import {
  buildPlacementRows,
  parsePlacementThemeId,
  placementDetailSubtitle,
  placementThemeOptions,
  rowHasError,
  themeHint,
  togglePlacement,
  upsertPlacement,
} from './PlacementsTab.model'

const homeType: PlacementType = {
  id: 7,
  code: 'home_page',
  name: 'Home page',
  feature_key: 'home',
}

const lobbyType: PlacementType = {
  id: 8,
  code: 'lobby',
  name: 'Lobby',
  feature_key: null,
}

const activeHome: Placement = { placementTypeId: 7, placementTypeThemeId: 101 }
const unknownActive: Placement = { placementTypeId: 42, placementTypeThemeId: null }

const themes: readonly PlacementTheme[] = [
  { id: 101, name: 'Gold map' },
  { id: 102, name: 'Silver map' },
]

function emptyErrors(): ChainOfferTemplateErrors {
  return {
    placementErrors: new Map(),
    itemErrors: new Map(),
  }
}

describe('Chain Offer PlacementsTab model', () => {
  it('builds catalog rows and appends active placements missing from the current catalog', () => {
    const rows = buildPlacementRows([homeType, lobbyType], [activeHome, unknownActive])

    expect(rows.map((row) => row.typeId)).toEqual([7, 8, 42])
    expect(rows[0]).toMatchObject({ activeIndex: 0, activePlacement: activeHome, unknown: false })
    expect(rows[2]).toMatchObject({
      name: 'Unknown placement 42',
      code: '42',
      activeIndex: 1,
      activePlacement: unknownActive,
      unknown: true,
    })
  })

  it('toggles and upserts placements by placement type id', () => {
    expect(togglePlacement([], 7, true)).toEqual([{ placementTypeId: 7, placementTypeThemeId: null }])
    expect(togglePlacement([activeHome, unknownActive], 7, false)).toEqual([unknownActive])
    expect(upsertPlacement([activeHome], 7, 102)).toEqual([{ placementTypeId: 7, placementTypeThemeId: 102 }])
    expect(upsertPlacement([activeHome], 8, null)).toEqual([
      activeHome,
      { placementTypeId: 8, placementTypeThemeId: null },
    ])
  })

  it('projects theme picker options, hints, and nullable selected ids', () => {
    expect(placementThemeOptions(themes)).toEqual([
      { value: '101', label: 'Gold map' },
      { value: '102', label: 'Silver map' },
    ])
    expect(themeHint(false, 2)).toBe('Toggle the placement on before choosing a theme.')
    expect(themeHint(true, 0)).toBe('No placement themes are defined.')
    expect(parsePlacementThemeId('102')).toBe(102)
    expect(parsePlacementThemeId('0')).toBeNull()
    expect(parsePlacementThemeId('1.5')).toBeNull()
  })

  it('resolves detail subtitles and active row errors', () => {
    const rows = buildPlacementRows([homeType], [activeHome])
    const errors = emptyErrors()
    errors.placementErrors.set(0, { placementTypeThemeId: 'Theme is required.' })

    expect(placementDetailSubtitle(rows[0]!)).toBe('home_page · home')
    expect(placementDetailSubtitle(buildPlacementRows([], [unknownActive])[0]!)).toBe('Placement type id 42')
    expect(rowHasError(rows[0]!, errors)).toBe(true)
    expect(rowHasError({ ...rows[0]!, activeIndex: -1 }, errors)).toBe(false)
  })
})
