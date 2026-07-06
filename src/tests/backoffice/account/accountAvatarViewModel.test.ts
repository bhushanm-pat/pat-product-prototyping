import { describe, expect, it } from 'vitest'
import type { AvatarCatalogEntry, AvatarSetConfig } from '@/shared/gamification/avatarCatalog'
import {
  getAccountAvatarGrantBadge,
  getAccountLockedAvatarRows,
} from '@/backoffice/components/pages/account/accountAvatarViewModel'

const makeAvatar = (overrides: Partial<AvatarCatalogEntry>): AvatarCatalogEntry => ({
  id: 'avatar-1',
  label: 'Avatar One',
  src: '/avatar.webp',
  unlockMode: 'locked',
  rewardCode: null,
  ...overrides,
})

const makePack = (overrides: Partial<AvatarSetConfig>): AvatarSetConfig => ({
  code: 'pack-1',
  name: 'Pack One',
  status: 'active',
  owner: 'Profile Identity',
  unlockPolicy: 'Locked avatars',
  description: 'Test pack',
  availableFrom: '2026-01-01T00:00:00.000Z',
  modified_at: '2026-01-01T00:00:00.000Z',
  avatars: [makeAvatar({})],
  ...overrides,
})

describe('accountAvatarViewModel', () => {
  it('builds locked avatar rows with grant-state badge models', () => {
    const rows = getAccountLockedAvatarRows(
      [
        makePack({
          name: 'Winter',
          avatars: [
            makeAvatar({ id: 'locked-a', label: 'Locked A' }),
            makeAvatar({ id: 'free-a', label: 'Free A', unlockMode: 'free' }),
          ],
        }),
      ],
      ['locked-a'],
    )

    expect(rows).toEqual([
      {
        id: 'locked-a',
        label: 'Locked A',
        src: '/avatar.webp',
        packName: 'Winter',
        isUnlocked: true,
        status: { label: 'Unlocked', variant: 'success' },
      },
    ])
  })

  it('maps missing grants to locked badge state', () => {
    expect(getAccountAvatarGrantBadge(false)).toEqual({ label: 'Locked', variant: 'secondary' })
  })
})
