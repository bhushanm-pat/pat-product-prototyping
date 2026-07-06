import { describe, expect, it } from 'vitest'
import type { MetaGameTemplateOption } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import { getMetaGameMetaLine, getMetaGamePrimaryLabel, isAssignedMetaGameInstance } from './MetaGamesTab.model'

function option(patch: Partial<MetaGameTemplateOption> = {}): MetaGameTemplateOption {
  return {
    id: '17',
    code: 'place-puzzle-weekend',
    name: 'Weekend Puzzle',
    displayName: 'Weekend Place Puzzle',
    active: true,
    isAvailable: true,
    ...patch,
  }
}

describe('MetaGamesTab model', () => {
  it('formats picker labels and compact metadata', () => {
    const row = option({ expires_after_hours: 48 })

    expect(getMetaGamePrimaryLabel(row)).toBe('Weekend Puzzle')
    expect(getMetaGameMetaLine(row)).toBe('Weekend Place Puzzle · #17 · place-puzzle-weekend · 48h')
  })

  it('allows removal only for assigned rows with positive integer ids', () => {
    expect(isAssignedMetaGameInstance({ id: '42', effective_status: 'assigned' })).toBe(true)
    expect(isAssignedMetaGameInstance({ id: '42.5', effective_status: 'assigned' })).toBe(false)
    expect(isAssignedMetaGameInstance({ id: '42', effective_status: 'completed' })).toBe(false)
  })
})
