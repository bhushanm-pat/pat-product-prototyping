import { describe, expect, it } from 'vitest'
import type { LoyaltyLevelBenefit } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import {
  emptyBenefitUrlToNull,
  existingBenefitLabels,
  formatBenefitValueSuffix,
  hasSavedBenefitErrors,
  patchBenefitType,
  saveBenefitDraft,
} from '../LevelBenefits.model'

const presence: LoyaltyLevelBenefit = {
  label: 'VIP host',
  type: 'PRESENCE',
  value: null,
  iconUrl: null,
}

const percentage: LoyaltyLevelBenefit = {
  label: 'Boost',
  type: 'PERCENTAGE',
  value: 0.25,
  iconUrl: 'https://example.test/boost.png',
}

describe('LevelBenefits model', () => {
  it('adds or edits one benefit draft by modal state', () => {
    expect(saveBenefitDraft([presence], { mode: 'add', idx: 1 }, percentage)).toEqual([presence, percentage])
    expect(
      saveBenefitDraft([presence, percentage], { mode: 'edit', idx: 0 }, { ...presence, label: 'Concierge' }),
    ).toEqual([{ ...presence, label: 'Concierge' }, percentage])
  })

  it('excludes the edited row from duplicate-label candidates', () => {
    expect(existingBenefitLabels([presence, percentage], { mode: 'edit', idx: 1 })).toEqual(['VIP host'])
    expect(existingBenefitLabels([presence, percentage], { mode: 'add', idx: 2 })).toEqual(['VIP host', 'Boost'])
  })

  it('detects saved benefit row errors', () => {
    expect(hasSavedBenefitErrors({ benefits: [{ label: 'Required' }] })).toBe(true)
    expect(hasSavedBenefitErrors({ benefits: [{}] })).toBe(false)
  })

  it('resets percentage values when switching to presence and formats saved percentage suffixes', () => {
    expect(patchBenefitType(percentage, 'PRESENCE')).toEqual({ ...percentage, type: 'PRESENCE', value: null })
    expect(patchBenefitType(presence, 'PERCENTAGE')).toEqual({ ...presence, type: 'PERCENTAGE', value: 0 })
    expect(patchBenefitType(presence, 'UNKNOWN')).toBe(presence)
    expect(formatBenefitValueSuffix(percentage)).toBe(' — 25%')
    expect(emptyBenefitUrlToNull('')).toBeNull()
    expect(emptyBenefitUrlToNull('https://example.test/icon.png')).toBe('https://example.test/icon.png')
  })
})
