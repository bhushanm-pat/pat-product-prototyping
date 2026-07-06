import { describe, expect, it } from 'vitest'
import type { EmbeddedTierRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import {
  applyTierDrafts,
  computeComplementContributionStake,
  computeTierSums,
  emptyCellToNull,
  EMPTY_TIER_DRAFTS,
  getActiveTierDrafts,
  isChanceSumValid,
  isStakeSumValid,
  patchTierDraft,
} from './TiersTab.model'

const activeMini: EmbeddedTierRow = {
  id: 1,
  inactive: false,
  type: 'mini',
  chance: '0.4',
  contributionStake: '0.2',
  nextContributionStake: '0.7',
  seed: '100',
  title: 'Mini',
  rank: 1,
}

const activeMajor: EmbeddedTierRow = {
  ...activeMini,
  id: 2,
  type: 'major',
  chance: '0.6',
  contributionStake: '0.3',
  nextContributionStake: '0.25',
}

const inactiveGrand: EmbeddedTierRow = {
  ...activeMini,
  id: 3,
  inactive: true,
  type: 'grand',
  chance: '0.9',
  contributionStake: '0.9',
}

describe('TiersTab model', () => {
  it('sums only active tier chance and contribution stake values', () => {
    const sums = computeTierSums([activeMini, activeMajor, inactiveGrand])

    expect(sums).toEqual({ chance: 1, stake: 0.5 })
    expect(isChanceSumValid(sums)).toBe(true)
    expect(isStakeSumValid(sums)).toBe(true)
  })

  it('ignores malformed active tier numeric cells in summary sums', () => {
    const sums = computeTierSums([{ ...activeMini, chance: 'bad', contributionStake: ['0.4'] as unknown as string }])

    expect(sums).toEqual({ chance: 0, stake: 0 })
  })

  it('invalidates local cell drafts when Retool provides a new tier source array', () => {
    const source = [activeMini]
    const nextSource = [activeMajor]
    const draft = patchTierDraft({ source, byId: EMPTY_TIER_DRAFTS }, source, activeMini.id, {
      chance: '0.75',
    })

    expect(getActiveTierDrafts(draft, source)).toEqual({ 1: { chance: '0.75' } })
    expect(getActiveTierDrafts(draft, nextSource)).toBe(EMPTY_TIER_DRAFTS)
  })

  it('applies sparse inline edits without mutating the Retool source row', () => {
    const source = [activeMini]
    const draft = patchTierDraft({ source, byId: EMPTY_TIER_DRAFTS }, source, activeMini.id, {
      contributionStake: '0.9',
    })
    const rows = applyTierDrafts(source, draft.byId)

    expect(rows).toEqual([{ ...activeMini, contributionStake: '0.9' }])
    expect(source[0]?.contributionStake).toBe('0.2')
  })

  it('computes CCS display from NCS with non-finite fallback', () => {
    expect(computeComplementContributionStake(activeMajor)).toBe(0.75)
    expect(computeComplementContributionStake({ ...activeMajor, nextContributionStake: null })).toBe(1)
    expect(computeComplementContributionStake({ ...activeMajor, nextContributionStake: 'not-a-number' })).toBe(0)
  })

  it('preserves non-empty edited cell strings while clearing blanks', () => {
    expect(emptyCellToNull('')).toBeNull()
    expect(emptyCellToNull('0.2500')).toBe('0.2500')
  })
})
