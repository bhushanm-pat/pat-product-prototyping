import { describe, expect, it } from 'vitest'
import type { AvatarSetConfig } from '@/shared/gamification/avatarCatalog'
import {
  formatAvatarPackAvailableFrom,
  getAvatarPackAvailabilityBadge,
} from '@/backoffice/components/pages/avatars/avatarsViewModel'

type AvatarPackAvailabilityInput = Pick<AvatarSetConfig, 'availableFrom' | 'status'>

const makePack = (overrides: Partial<AvatarPackAvailabilityInput>): AvatarPackAvailabilityInput => ({
  availableFrom: '2024-01-01T00:00:00.000Z',
  status: 'active',
  ...overrides,
})

describe('avatarsViewModel', () => {
  it('maps avatar pack lifecycle states to availability badges', () => {
    const now = new Date('2024-06-01T00:00:00.000Z').getTime()

    expect(getAvatarPackAvailabilityBadge(makePack({ status: 'retired' }), now)).toEqual({
      label: 'Retired',
      variant: 'destructive',
    })
    expect(getAvatarPackAvailabilityBadge(makePack({ status: 'draft' }), now)).toEqual({
      label: 'Draft',
      variant: 'secondary',
    })
    expect(getAvatarPackAvailabilityBadge(makePack({ status: 'needs_asset' }), now)).toEqual({
      label: 'Draft',
      variant: 'secondary',
    })
    expect(getAvatarPackAvailabilityBadge(makePack({ availableFrom: '2024-01-01T00:00:00.000Z' }), now)).toEqual({
      label: 'Live',
      variant: 'success',
    })
    expect(getAvatarPackAvailabilityBadge(makePack({ availableFrom: '2024-12-01T00:00:00.000Z' }), now)).toEqual({
      label: 'Scheduled',
      variant: 'secondary',
    })
  })

  it('formats avatar pack availability dates with empty and invalid fallbacks', () => {
    expect(formatAvatarPackAvailableFrom('')).toBe('—')
    expect(formatAvatarPackAvailableFrom('not-a-date')).toBe('—')
    expect(formatAvatarPackAvailableFrom('2024-01-01T00:00:00.000Z')).not.toBe('—')
  })
})
