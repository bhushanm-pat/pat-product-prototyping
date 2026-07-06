import { describe, expect, it } from 'vitest'
import type { OfferErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'
import { buildOfferSectionAnchors, countPresent } from './OfferEditor.model'

describe('OfferEditor model', () => {
  it('counts only present validation messages', () => {
    expect(countPresent('Required', undefined, null, '')).toBe(2)
  })

  it('projects section anchors with per-section error counts', () => {
    const errors: OfferErrors = {
      lockedUrl: 'Required',
      unlockedUrl: undefined,
      claimedUrl: undefined,
      foregroundLockedUrl: undefined,
      foregroundUnlockedUrl: 'Invalid URL',
      foregroundClaimedUrl: undefined,
      buttonDefaultIconUrl: 'Required',
      buttonHoverIconUrl: undefined,
      buttonActiveIconUrl: undefined,
      buttonDisabledIconUrl: undefined,
      buttonClaimedIconUrl: 'Invalid URL',
      gcIconUrl: undefined,
      scIconUrl: 'Required',
      freeSpinsIconUrl: undefined,
      purchaseIconUrl: undefined,
    }

    expect(buildOfferSectionAnchors('offer_a', errors)).toEqual([
      { id: 'offer-offer_a-state', label: 'State Images', errorCount: 1 },
      { id: 'offer-offer_a-foreground', label: 'Foreground', errorCount: 1 },
      { id: 'offer-offer_a-button', label: 'Button Icons', errorCount: 2 },
      { id: 'offer-offer_a-reward', label: 'Reward Icons', errorCount: 1 },
    ])
  })
})
