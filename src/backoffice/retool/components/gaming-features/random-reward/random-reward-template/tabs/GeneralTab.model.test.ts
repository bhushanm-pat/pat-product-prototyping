import { describe, expect, it } from 'vitest'

import type {
  MiniGameTypeRow,
  PlacementTypeRow,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import {
  buildMiniGameTypeOptions,
  buildPlacementChipOptions,
  dedupeTemplateTags,
  getToggledPlacementTypeId,
  normalizeTemplateTag,
  parsePositiveCatalogId,
} from './GeneralTab.model'

function miniGameType(overrides: Partial<MiniGameTypeRow>): MiniGameTypeRow {
  return {
    id: 1,
    code: 'wheel',
    name: 'Wheel',
    mini_game_type_id: 10,
    feature_key: 'wheel',
    ...overrides,
  }
}

function placement(overrides: Partial<PlacementTypeRow>): PlacementTypeRow {
  return {
    brand_placement_type_id: 1,
    brand_placement_type_code: 'home',
    placement_type_id: 100,
    placement_type_code: 'home',
    name: 'Home',
    ...overrides,
  }
}

describe('RandomRewardTemplate GeneralTab model', () => {
  it('deduplicates mini-game options by DTO id while preserving the first label', () => {
    expect(
      buildMiniGameTypeOptions([
        miniGameType({ id: 1, name: 'Wheel', mini_game_type_id: 10 }),
        miniGameType({ id: 2, name: 'Duplicate wheel label', mini_game_type_id: 10 }),
        miniGameType({ id: 3, name: 'Chest', mini_game_type_id: 20 }),
      ]),
    ).toEqual([
      { value: '10', label: 'Wheel' },
      { value: '20', label: 'Chest' },
    ])
  })

  it('parses picker ids as positive integers only', () => {
    expect(parsePositiveCatalogId('15')).toBe(15)
    expect(parsePositiveCatalogId(undefined)).toBeNull()
    expect(parsePositiveCatalogId('')).toBeNull()
    expect(parsePositiveCatalogId('0')).toBeNull()
    expect(parsePositiveCatalogId('-1')).toBeNull()
    expect(parsePositiveCatalogId('1.5')).toBeNull()
  })

  it('normalizes and deduplicates tags using template tag rules', () => {
    const tags = ['VIP Launch!', 'vip-launch', 'High Roller', 'spins+coins']

    expect(tags.map(normalizeTemplateTag)).toEqual(['vip-launch', 'vip-launch', 'high-roller', 'spinscoins'])
    expect(dedupeTemplateTags(tags.map(normalizeTemplateTag))).toEqual(['vip-launch', 'high-roller', 'spinscoins'])
  })

  it('projects placement rows and resolves the toggled placement id', () => {
    const rows = [
      placement({ placement_type_id: 100, name: 'Home' }),
      placement({ placement_type_id: 200, name: 'Shop' }),
    ]

    expect(buildPlacementChipOptions(rows)).toEqual([
      { key: '100', label: 'Home' },
      { key: '200', label: 'Shop' },
    ])
    expect(getToggledPlacementTypeId(['100'], ['100', '200'])).toBe(200)
    expect(getToggledPlacementTypeId(['100', '200'], ['200'])).toBe(100)
    expect(getToggledPlacementTypeId(['100'], ['100'])).toBeNull()
  })
})
