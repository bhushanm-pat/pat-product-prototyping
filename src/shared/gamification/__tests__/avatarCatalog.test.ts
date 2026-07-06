import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  getActiveAvatarSetConfigs,
  getAllAvatarSetConfigs,
  getAvailableAvatarSetConfigs,
  useAvatarPackStore,
  type AvatarSetConfig,
} from '@/shared/gamification/avatarCatalog'

const DAY_MS = 24 * 60 * 60 * 1000

function makePack(overrides: Partial<AvatarSetConfig>): AvatarSetConfig {
  return {
    code: 'test-pack',
    name: 'Test Pack',
    status: 'active',
    owner: 'Test',
    unlockPolicy: '',
    description: '',
    availableFrom: '2026-01-01T00:00:00.000Z',
    modified_at: '2026-01-01T00:00:00.000Z',
    avatars: [{ id: 'a1', label: 'A1', src: '/a1.webp', unlockMode: 'free', rewardCode: null }],
    ...overrides,
  }
}

describe('avatar pack catalog', () => {
  beforeEach(() => {
    useAvatarPackStore.getState().resetPacks()
  })
  afterEach(() => {
    useAvatarPackStore.getState().resetPacks()
  })

  it('hides packs whose availableFrom is in the future from the player picker', () => {
    const now = Date.now()
    useAvatarPackStore
      .getState()
      .savePack(makePack({ code: 'future-pack', availableFrom: new Date(now + 5 * DAY_MS).toISOString() }))

    const availableCodes = getAvailableAvatarSetConfigs(now).map((pack) => pack.code)
    expect(availableCodes).not.toContain('future-pack')
    // It is still an active pack, just not yet available.
    expect(getActiveAvatarSetConfigs().map((pack) => pack.code)).toContain('future-pack')
  })

  it('shows packs once their availableFrom datetime has passed', () => {
    const now = Date.now()
    useAvatarPackStore
      .getState()
      .savePack(makePack({ code: 'live-pack', availableFrom: new Date(now - DAY_MS).toISOString() }))

    expect(getAvailableAvatarSetConfigs(now).map((pack) => pack.code)).toContain('live-pack')
  })

  it('savePack inserts a new pack and replaces an existing one by code', () => {
    const before = useAvatarPackStore.getState().packs.length
    useAvatarPackStore.getState().savePack(makePack({ code: 'new-pack', name: 'First' }))
    expect(useAvatarPackStore.getState().packs.length).toBe(before + 1)

    useAvatarPackStore.getState().savePack(makePack({ code: 'new-pack', name: 'Renamed' }))
    const matches = useAvatarPackStore.getState().packs.filter((pack) => pack.code === 'new-pack')
    expect(matches).toHaveLength(1)
    expect(matches[0]?.name).toBe('Renamed')
  })

  it('keeps retired packs out of the player picker but available for resolution', () => {
    const now = Date.now()
    useAvatarPackStore
      .getState()
      .savePack(
        makePack({ code: 'retired-pack', status: 'retired', availableFrom: new Date(now - DAY_MS).toISOString() }),
      )

    // Hidden from new selection...
    expect(getAvailableAvatarSetConfigs(now).map((pack) => pack.code)).not.toContain('retired-pack')
    expect(getActiveAvatarSetConfigs().map((pack) => pack.code)).not.toContain('retired-pack')
    // ...but still resolvable so existing selections keep rendering (grandfathering).
    expect(getAllAvatarSetConfigs().map((pack) => pack.code)).toContain('retired-pack')
  })

  it('removePack deletes a pack by code', () => {
    useAvatarPackStore.getState().savePack(makePack({ code: 'temp-pack' }))
    useAvatarPackStore.getState().removePack('temp-pack')
    expect(useAvatarPackStore.getState().packs.map((pack) => pack.code)).not.toContain('temp-pack')
  })

  it('keeps the protected baseline pack active even when asked to retire it', () => {
    const protectedPack = useAvatarPackStore.getState().packs.find((pack) => pack.protected)
    if (!protectedPack) throw new Error('expected a protected baseline pack in the seed')

    useAvatarPackStore.getState().savePack({ ...protectedPack, status: 'retired' })

    const after = useAvatarPackStore.getState().packs.find((pack) => pack.code === protectedPack.code)
    expect(after?.status).toBe('active')
  })

  it('refuses to delete the protected baseline pack', () => {
    const protectedPack = useAvatarPackStore.getState().packs.find((pack) => pack.protected)
    if (!protectedPack) return

    useAvatarPackStore.getState().removePack(protectedPack.code)

    expect(useAvatarPackStore.getState().packs.map((pack) => pack.code)).toContain(protectedPack.code)
  })

  it('does not mutate the seed when editing store packs', () => {
    const seedPack = useAvatarPackStore.getState().packs[0]
    const originalName = seedPack?.name
    useAvatarPackStore.getState().savePack(makePack({ code: seedPack?.code ?? '', name: 'Mutated' }))
    useAvatarPackStore.getState().resetPacks()
    expect(useAvatarPackStore.getState().packs[0]?.name).toBe(originalName)
  })
})
