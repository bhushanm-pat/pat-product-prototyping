import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import type { Reward } from '@/app/types/chainoffer'
import { buildDialogFromSimpleConfig, createSimpleConfig } from '@/app/utils/simpleChainOfferConfig'

describe('simpleChainOfferConfig', () => {
  it('builds dialog props with correct item mapping', () => {
    const config = createSimpleConfig({
      expiresInSeconds: 1800,
      items: [
        {
          type: 'PURCHASE',
          price: 19.99,
          rewards: [
            { type: 'GC', amount: 75000 },
            { type: 'SC', amount: 0.5 },
          ],
        },
        {
          type: 'FREE',
          rewards: [
            { type: 'FREE_SPINS', amount: 20 },
            { type: 'STARS', amount: 15 },
          ],
        },
        { type: 'FREE', rewards: [{ type: 'RANDOM', name: 'Mystery Wheel' }] },
      ],
    })
    const dialog = buildDialogFromSimpleConfig(config, { now: 0 })
    expect(dialog.items).toHaveLength(3)
    expect(nth(dialog.items, 0).type).toBe('PURCHASE')
    expect(nth(dialog.items, 0).rewards.find((r: Reward) => r.type === 'GC')?.amount).toBe(75000)
    expect(nth(dialog.items, 1).rewards.find((r: Reward) => r.type === 'FREE_SPINS')?.amount).toBe(20)
    expect(nth(nth(dialog.items, 2).rewards, 0).type).toBe('RANDOM')
    // expiry check
    expect(new Date(dialog.endTime).getTime()).toBe(1800 * 1000)
  })

  it('maps STARS reward to XP type', () => {
    const config = createSimpleConfig({
      items: [{ type: 'FREE', rewards: [{ type: 'STARS', amount: 25 }] }],
    })
    const dialog = buildDialogFromSimpleConfig(config, { now: 0 })
    expect(nth(nth(dialog.items, 0).rewards, 0).type).toBe('XP')
    expect(nth(nth(dialog.items, 0).rewards, 0).amount).toBe(25)
  })

  it('maps RANDOM reward with amount 1 and preserves name', () => {
    const config = createSimpleConfig({
      items: [{ type: 'FREE', rewards: [{ type: 'RANDOM', name: 'Lucky Box' }] }],
    })
    const dialog = buildDialogFromSimpleConfig(config, { now: 0 })
    const reward = nth(nth(dialog.items, 0).rewards, 0)
    expect(reward.type).toBe('RANDOM')
    expect(reward.amount).toBe(1)
    expect('name' in reward && reward.name).toBe('Lucky Box')
  })

  it('throws when PURCHASE item has no price', () => {
    const config = createSimpleConfig({
      items: [{ type: 'PURCHASE', rewards: [{ type: 'GC', amount: 1000 }] }],
    })
    expect(() => buildDialogFromSimpleConfig(config)).toThrow('missing valid price')
  })

  it('throws when PURCHASE item has NaN price', () => {
    const config = createSimpleConfig({
      items: [{ type: 'PURCHASE', price: NaN, rewards: [{ type: 'GC', amount: 1000 }] }],
    })
    expect(() => buildDialogFromSimpleConfig(config)).toThrow('missing valid price')
  })

  it('sets first item to UNLOCKED and rest to LOCKED', () => {
    const config = createSimpleConfig({
      items: [
        { type: 'FREE', rewards: [{ type: 'GC', amount: 100 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 200 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 300 }] },
      ],
    })
    const dialog = buildDialogFromSimpleConfig(config)
    expect(nth(dialog.items, 0).status).toBe('UNLOCKED')
    expect(nth(dialog.items, 1).status).toBe('LOCKED')
    expect(nth(dialog.items, 2).status).toBe('LOCKED')
  })

  it('assigns position 1-indexed to each item', () => {
    const config = createSimpleConfig({
      items: [
        { type: 'FREE', rewards: [{ type: 'GC', amount: 100 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 200 }] },
      ],
    })
    const dialog = buildDialogFromSimpleConfig(config)
    expect(nth(dialog.items, 0).position).toBe(1)
    expect(nth(dialog.items, 1).position).toBe(2)
  })

  it('cycles background images for items beyond the available set', () => {
    const config = createSimpleConfig({
      items: [
        { type: 'FREE', rewards: [{ type: 'GC', amount: 100 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 200 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 300 }] },
        { type: 'FREE', rewards: [{ type: 'GC', amount: 400 }] },
      ],
    })
    const dialog = buildDialogFromSimpleConfig(config)
    // 4th item should wrap to the 1st background
    expect(nth(dialog.items, 3).backgroundImage).toBe(nth(dialog.items, 0).backgroundImage)
  })

  it('passes title and termsUrl through to dialog props', () => {
    const config = createSimpleConfig({
      title: 'Special Sale',
      termsUrl: 'https://example.com/tos',
    })
    const dialog = buildDialogFromSimpleConfig(config)
    expect(dialog.title).toBe('Special Sale')
    expect(dialog.termsUrl).toBe('https://example.com/tos')
  })

  it('uses Date.now() when opts.now is not provided', () => {
    const config = createSimpleConfig({ expiresInSeconds: 60 })
    const before = Date.now()
    const dialog = buildDialogFromSimpleConfig(config)
    const after = Date.now()

    const endMs = new Date(dialog.endTime).getTime()
    expect(endMs).toBeGreaterThanOrEqual(before + 60_000)
    expect(endMs).toBeLessThanOrEqual(after + 60_000)
  })

  it('sets PURCHASE item price on dialog item', () => {
    const config = createSimpleConfig({
      items: [{ type: 'PURCHASE', price: 14.99, rewards: [{ type: 'GC', amount: 5000 }] }],
    })
    const dialog = buildDialogFromSimpleConfig(config)
    expect(nth(dialog.items, 0).price).toBe(14.99)
  })

  it('does not set price on FREE items', () => {
    const config = createSimpleConfig({
      items: [{ type: 'FREE', rewards: [{ type: 'GC', amount: 1000 }] }],
    })
    const dialog = buildDialogFromSimpleConfig(config)
    expect(nth(dialog.items, 0).price).toStrictEqual(undefined)
  })
})
