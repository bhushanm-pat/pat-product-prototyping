import { describe, expect, it } from 'vitest'

import {
  LEGAL_LINKS_BY_BRAND,
  PLAYFAME_LEGAL_LINKS,
  createWelcomeBonusSegments,
  createWelcomeSparkles,
  getWelcomeBrandAbbrev,
  getWelcomeLegalLinks,
} from './welcomeModalModel'

const ZERO_RNG = () => 0

describe('welcomeModalModel', () => {
  it('creates deterministic sparkle positions when rng is injected', () => {
    const sparkles = createWelcomeSparkles(ZERO_RNG)

    expect(sparkles).toHaveLength(8)
    expect(sparkles[0]).toEqual({ id: 0, left: '10%', top: '10%', delay: 0 })
    expect(sparkles[7]).toEqual({ id: 7, left: '10%', top: '10%', delay: 2.1 })
  })

  it('keeps PlayFame legal links as the default brand link set', () => {
    expect(LEGAL_LINKS_BY_BRAND.playfame).toBe(PLAYFAME_LEGAL_LINKS)
    expect(PLAYFAME_LEGAL_LINKS.map((link) => link.label)).toEqual([
      'Sweepstakes Rules',
      'Terms of Use',
      'Privacy Policy',
    ])
  })

  it('falls back to PlayFame legal links for unknown brands', () => {
    expect(getWelcomeLegalLinks('unknown-brand')).toBe(PLAYFAME_LEGAL_LINKS)
    expect(getWelcomeLegalLinks('spindoo').map((link) => link.href)).toEqual([
      'https://www.spindoo.us/sweepstakes-rules',
      'https://www.spindoo.us/terms',
      'https://www.spindoo.us/privacy',
    ])
  })

  it('uses PlayFame abbreviation when a brand does not define one', () => {
    expect(getWelcomeBrandAbbrev(undefined)).toBe('PF')
    expect(getWelcomeBrandAbbrev('MB')).toBe('MB')
  })

  it('formats welcome bonus segments with readable list punctuation', () => {
    expect(
      createWelcomeBonusSegments([
        { type: 'GC', amount: 1000 },
        { type: 'SC', amount: 2.5 },
        { type: 'FS', amount: 10 },
      ]),
    ).toEqual([
      {
        id: 'GC-0',
        amountLabel: '1,000',
        color: 'var(--color-gold)',
        separator: ', ',
        type: 'GC',
      },
      {
        id: 'SC-1',
        amountLabel: '2.5',
        color: 'var(--color-success)',
        separator: ' and ',
        type: 'SC',
      },
      {
        id: 'FS-2',
        amountLabel: '10',
        color: 'var(--color-cyan-400)',
        separator: '',
        type: 'FS',
      },
    ])
  })
})
