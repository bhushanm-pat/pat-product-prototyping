import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { APP_AUDIO_EVENT_CONFIGS, type AppSoundEvent } from '@/shared/gamification/audioEvents'

const GENERATED_EVENTS: readonly AppSoundEvent[] = [
  'ui.cta',
  'card.pack.ready',
  'card.pack.open',
  'achievement.unlock',
  'reward.win',
  'trail.meter.grant',
  'profile.showcase',
]

describe('APP_AUDIO_EVENT_CONFIGS', () => {
  it('uses generated active assets for gamification sounds', () => {
    const configs = new Map(APP_AUDIO_EVENT_CONFIGS.map((config) => [config.event, config]))

    for (const event of GENERATED_EVENTS) {
      const config = configs.get(event)
      expect(config?.status).toBe('active')
      expect(config?.src).toContain('/audio/gamification/')
    }
  })

  it('points every active sound to a public asset', () => {
    const activeConfigs = APP_AUDIO_EVENT_CONFIGS.filter((config) => config.status === 'active')

    for (const config of activeConfigs) {
      const sources = Array.isArray(config.src) ? config.src : [config.src]
      for (const source of sources) {
        expect(existsSync(join(process.cwd(), 'public', source.replace(/^\//, '')))).toBe(true)
      }
    }
  })

  it('carries no open SFX debt — every event plays a dedicated generated asset', () => {
    const debt = APP_AUDIO_EVENT_CONFIGS.filter((config) => config.status === 'needs_sfx')
    expect(debt.map((config) => config.event)).toEqual([])

    const showcase = APP_AUDIO_EVENT_CONFIGS.find((item) => item.event === 'profile.showcase')
    expect(showcase).toMatchObject({
      owner: 'Profile showcase',
      status: 'active',
      src: '/audio/gamification/profile-showcase.mp3',
    })
  })
})
