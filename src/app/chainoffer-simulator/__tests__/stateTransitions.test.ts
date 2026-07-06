/**
 * State Transition Tests
 *
 * Tests for chain offer state machine logic:
 * - Sequential unlocking for chain offers
 * - Immediate completion for multioptional offers
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { nth } from '@/tests/setup'
import { useBrandStore } from '@/app/brands/brandStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useChainOfferRegistry } from '../stores/useChainOfferRegistry'
import type { ChainOfferConfig, ActiveMapItem } from '../types'
import { must } from '@/shared/utils/guards'

// Test offer ID
const TEST_ID = 'test-offer'

describe('Chain Offer State Transitions', () => {
  beforeEach(() => {
    // Reset store before each test
    useChainOfferRegistry.getState().clear()
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      showToast: false,
    })
    useBrandStore.setState({ activeBrandId: 'jackpota' })
    useCosmeticsStore.getState().reset()
  })

  describe('Sequential Chain Offer', () => {
    const sequentialConfig: ChainOfferConfig = {
      offerType: 'CHAIN_OFFER',
      durationMinutes: 15,
      items: [
        { type: 'PURCHASE', price: 4.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
        { type: 'FREE', rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
        { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
      ],
    }

    it('initializes with first item UNLOCKED and rest LOCKED', () => {
      const { create } = useChainOfferRegistry.getState()
      create(TEST_ID, sequentialConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(nth(chainOffer.items, 0).status).toBe('UNLOCKED')
      expect(nth(chainOffer.items, 1).status).toBe('LOCKED')
      expect(nth(chainOffer.items, 2).status).toBe('LOCKED')
    })

    it('claiming first item unlocks second item', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, sequentialConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 0).id)

      const updated = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(nth(updated.items, 0).status).toBe('CLAIMED')
      expect(nth(updated.items, 1).status).toBe('UNLOCKED')
      expect(nth(updated.items, 2).status).toBe('LOCKED')
    })

    it('claiming all items completes the offer', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, sequentialConfig)

      // Claim all items in sequence
      let chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 0).id)

      chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 1).id)

      chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 2).id)

      const final = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(final.completed).toBe(true)
      expect(final.items.every((item: ActiveMapItem) => item.status === 'CLAIMED')).toBe(true)
    })

    it('cannot claim a LOCKED item', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, sequentialConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      const result = claimItem(TEST_ID, nth(chainOffer.items, 1).id) // Second item is LOCKED

      expect(result.success).toBe(false)
      expect(result.reason).toBe('not_unlocked')
    })

    it('cannot claim an already CLAIMED item', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, sequentialConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 0).id)

      // Try to claim again
      const result = claimItem(TEST_ID, nth(chainOffer.items, 0).id)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('already_claimed')
    })

    it('opens collectible pack rewards once after a successful item claim', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(
        TEST_ID,
        {
          offerType: 'CHAIN_OFFER',
          durationMinutes: 15,
          items: [
            {
              type: 'FREE',
              rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: true },
            },
          ],
        },
        () => 0.25,
      )

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(nth(chainOffer.items, 0).rewards).toEqual([{ type: 'COLLECTIBLE_PACK', amount: 1, packType: 'gold' }])

      const result = claimItem(TEST_ID, nth(chainOffer.items, 0).id)
      expect(result.success).toBe(true)
      expect(useCardPackStore.getState().activePack?.packType).toBe('gold')
      expect(useCardPackStore.getState().queue).toEqual([])

      const duplicate = claimItem(TEST_ID, nth(chainOffer.items, 0).id)
      expect(duplicate.success).toBe(false)
      expect(useCardPackStore.getState().queue).toEqual([])
    })

    it('routes avatar-frame rewards into current-brand cosmetics after a successful item claim', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(
        TEST_ID,
        {
          offerType: 'CHAIN_OFFER',
          durationMinutes: 15,
          items: [
            {
              type: 'FREE',
              rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false, avatarFrame: true },
            },
          ],
        },
        () => 0.99,
      )

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(nth(chainOffer.items, 0).rewards).toEqual([{ type: 'AVATAR_FRAME', amount: 1, frameId: 'champion' }])

      const result = claimItem(TEST_ID, nth(chainOffer.items, 0).id)
      expect(result.success).toBe(true)
      expect(useCosmeticsStore.getState().facts.jackpota).toEqual({ bankedResult: true, bestRank: 1 })

      const duplicate = claimItem(TEST_ID, nth(chainOffer.items, 0).id)
      expect(duplicate.success).toBe(false)
    })
  })

  describe('Multioptional Offer', () => {
    const multioptionalConfig: ChainOfferConfig = {
      offerType: 'MULTIOPTIONAL',
      durationMinutes: 15,
      items: [
        { type: 'PURCHASE', price: 4.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
        { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
        { type: 'PURCHASE', price: 19.99, rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false } },
      ],
    }

    it('initializes with ALL items UNLOCKED', () => {
      const { create } = useChainOfferRegistry.getState()
      create(TEST_ID, multioptionalConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(nth(chainOffer.items, 0).status).toBe('UNLOCKED')
      expect(nth(chainOffer.items, 1).status).toBe('UNLOCKED')
      expect(nth(chainOffer.items, 2).status).toBe('UNLOCKED')
    })

    it('purchasing any item immediately completes the offer', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, multioptionalConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 1).id) // Purchase the middle item

      const updated = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      expect(updated.completed).toBe(true)
      expect(nth(updated.items, 1).status).toBe('CLAIMED')
    })

    it('cannot purchase after offer is completed', () => {
      const { create, claimItem } = useChainOfferRegistry.getState()
      create(TEST_ID, multioptionalConfig)

      const chainOffer = must(useChainOfferRegistry.getState().items.get(TEST_ID))
      claimItem(TEST_ID, nth(chainOffer.items, 0).id) // Complete the offer

      // Try to purchase another item
      const result = claimItem(TEST_ID, nth(chainOffer.items, 1).id)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('already_completed')
    })
  })

  describe('Remove', () => {
    it('removes the chain offer from the registry', () => {
      const { create, remove } = useChainOfferRegistry.getState()
      create(TEST_ID, {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      })

      expect(useChainOfferRegistry.getState().items.has(TEST_ID)).toBe(true)

      remove(TEST_ID)

      expect(useChainOfferRegistry.getState().items.has(TEST_ID)).toBe(false)
    })
  })

  describe('Clear', () => {
    it('clears all chain offers', () => {
      const { create, clear } = useChainOfferRegistry.getState()
      create('offer-1', {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      })
      create('offer-2', {
        offerType: 'CHAIN_OFFER',
        durationMinutes: 15,
        items: [{ type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } }],
      })

      expect(useChainOfferRegistry.getState().items.size).toBe(2)

      clear()

      expect(useChainOfferRegistry.getState().items.size).toBe(0)
    })
  })
})
