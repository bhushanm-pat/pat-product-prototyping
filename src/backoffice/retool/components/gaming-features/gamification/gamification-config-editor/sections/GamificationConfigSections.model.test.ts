import { describe, expect, it } from 'vitest'
import { parseAchievementTarget, rewardCodeOptionsFor, rulesSectionCopyFor } from './GamificationConfigSections.model'

describe('GamificationConfigSections model', () => {
  it('selects system-specific Rules section copy', () => {
    expect(rulesSectionCopyFor('Audio')).toEqual({
      subtitle: 'Sound asset, playback behavior, and operator-facing notes.',
      triggerLabel: 'Audio source',
      ruleLabel: 'Playback',
      descriptionLabel: 'Notes',
    })
    expect(rulesSectionCopyFor('Collections')).toEqual({
      subtitle: 'Collection entry point, routing rule, and economy notes.',
      triggerLabel: 'Entry / route',
      ruleLabel: 'Routing rule',
      descriptionLabel: 'Collection note',
    })
  })

  it('parses optional achievement targets from input strings', () => {
    expect(parseAchievementTarget('25')).toBe(25)
  })

  it('does not force a concrete reward code for profile badges', () => {
    expect(rewardCodeOptionsFor('profile_badge')).toEqual([])
  })
})
