import { beforeEach, describe, expect, it } from 'vitest'

import {
  DEFAULT_FIGMA_WHEEL_PRIZES,
  DEFAULT_LOYALTY_PRIZES,
  DEFAULT_PRIZES,
  getDefaultConfigForTheme,
  useRandomRewardRegistry,
} from '@/app/randomreward-simulator'
import type { PrizeConfig } from '@/app/randomreward-simulator'
import { getDefaultRewardAvatarId } from '@/shared/gamification/avatarCatalog'

function packPrizeIn(prizes: readonly PrizeConfig[]): PrizeConfig | undefined {
  return prizes.find((prize) => prize.type === 'COLLECTIBLE_PACK')
}

function framePrizeIn(prizes: readonly PrizeConfig[]): PrizeConfig | undefined {
  return prizes.find((prize) => prize.type === 'AVATAR_FRAME')
}

function avatarPrizeIn(prizes: readonly PrizeConfig[]): PrizeConfig | undefined {
  return prizes.find((prize) => prize.type === 'AVATAR')
}

describe('random reward simulator defaults', () => {
  beforeEach(() => {
    const store = useRandomRewardRegistry.getState()
    store.clear()
    store.resetInitFlags()
  })

  it('includes collectible card packs in default wheel presets', () => {
    expect(packPrizeIn(DEFAULT_PRIZES)).toMatchObject({ packType: 'gold', label: 'Gold Pack' })
    expect(packPrizeIn(DEFAULT_LOYALTY_PRIZES)).toMatchObject({ packType: 'diamond', label: 'Diamond Pack' })
    expect(packPrizeIn(DEFAULT_FIGMA_WHEEL_PRIZES)).toMatchObject({
      packType: 'royal_purple',
      label: 'Royal Purple Pack',
    })
  })

  it('includes avatar frames in loyalty wheel preset', () => {
    expect(framePrizeIn(DEFAULT_LOYALTY_PRIZES)).toMatchObject({
      frameId: 'finisher',
      label: 'Series Finisher Frame',
    })
  })

  it('includes unlockable avatars in default wheel presets', () => {
    const defaultRewardAvatarId = getDefaultRewardAvatarId()

    expect(avatarPrizeIn(DEFAULT_PRIZES)).toMatchObject({
      avatarId: defaultRewardAvatarId,
      label: 'Reward Avatar',
    })
  })

  it('creates and claims generated collectible pack prizes through the registry', () => {
    const store = useRandomRewardRegistry.getState()
    const config = getDefaultConfigForTheme('loyalty_wheel')
    const result = store.create('loyalty-pack', config)

    expect(result.success).toBe(true)

    const reward = useRandomRewardRegistry.getState().items.get('loyalty-pack')
    const packIndex = reward?.prizes.findIndex((prize) => prize.type === 'COLLECTIBLE_PACK') ?? -1

    expect(reward?.prizes[packIndex]).toMatchObject({
      type: 'COLLECTIBLE_PACK',
      label: 'Diamond Pack',
      packType: 'diamond',
    })

    const claim = useRandomRewardRegistry.getState().debug_presetAndClaim('loyalty-pack', packIndex)

    expect(claim.success).toBe(true)
    expect(claim.wonPrize).toMatchObject({ type: 'COLLECTIBLE_PACK', packType: 'diamond' })
  })

  it('creates and claims generated avatar-frame prizes through the registry', () => {
    const store = useRandomRewardRegistry.getState()
    const config = getDefaultConfigForTheme('loyalty_wheel')
    const result = store.create('loyalty-frame', config)

    expect(result.success).toBe(true)

    const reward = useRandomRewardRegistry.getState().items.get('loyalty-frame')
    const frameIndex = reward?.prizes.findIndex((prize) => prize.type === 'AVATAR_FRAME') ?? -1

    expect(reward?.prizes[frameIndex]).toMatchObject({
      type: 'AVATAR_FRAME',
      label: 'Series Finisher Frame',
      frameId: 'finisher',
    })

    const claim = useRandomRewardRegistry.getState().debug_presetAndClaim('loyalty-frame', frameIndex)

    expect(claim.success).toBe(true)
    expect(claim.wonPrize).toMatchObject({ type: 'AVATAR_FRAME', frameId: 'finisher' })
  })

  it('creates and claims generated avatar prizes through the registry', () => {
    const defaultRewardAvatarId = getDefaultRewardAvatarId()
    const store = useRandomRewardRegistry.getState()
    const config = getDefaultConfigForTheme('default')
    const result = store.create('default-avatar', config)

    expect(result.success).toBe(true)

    const reward = useRandomRewardRegistry.getState().items.get('default-avatar')
    const avatarIndex = reward?.prizes.findIndex((prize) => prize.type === 'AVATAR') ?? -1

    expect(reward?.prizes[avatarIndex]).toMatchObject({
      type: 'AVATAR',
      label: 'Reward Avatar',
      avatarId: defaultRewardAvatarId,
    })

    const claim = useRandomRewardRegistry.getState().debug_presetAndClaim('default-avatar', avatarIndex)

    expect(claim.success).toBe(true)
    expect(claim.wonPrize).toMatchObject({ type: 'AVATAR', avatarId: defaultRewardAvatarId })
  })
})
