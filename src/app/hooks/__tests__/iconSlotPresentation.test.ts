import { describe, expect, it } from 'vitest'

import {
  getQuestlineIconAlt,
  getQuestlineIconLabel,
  getQuestlineTimerDisplay,
  getSelectableOfferFromIconSlot,
} from '@/app/hooks/iconSlotPresentation'
import type { IconSlot } from '@/app/hooks/useIconSlots'

const chainOfferSlot = {
  slotId: 'slot-chainOffer-offer-1',
  offerId: 'offer-1',
  type: 'chainOffer',
  dialogType: 'chainOffer',
  offer: {
    id: 'offer-1',
    type: 'chainOffer',
    subtype: 'chain',
    dialogType: 'chainOffer',
    expiresAt: 1,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired: false,
    isCompleted: false,
    startedAt: 0,
  },
} satisfies IconSlot

const randomRewardSlot = {
  ...chainOfferSlot,
  slotId: 'slot-randomReward-reward-1',
  offerId: 'reward-1',
  type: 'randomReward',
  dialogType: 'randomReward',
  offer: {
    ...chainOfferSlot.offer,
    id: 'reward-1',
    type: 'randomReward',
    subtype: 'randomReward',
    dialogType: 'randomReward',
  },
} satisfies IconSlot

describe('icon slot presentation helpers', () => {
  it('maps questline slot types to shared labels and alt text', () => {
    expect(getQuestlineIconLabel('simple')).toBe('Quest')
    expect(getQuestlineIconLabel('questline')).toBe('Questline')
    expect(getQuestlineIconAlt('figma')).toBe('Figma Questline')
    expect(getQuestlineIconAlt('sequentialSlim')).toBe('Sequential Slim Questline')
  })

  it('maps questline statuses to timer or claim text', () => {
    expect(getQuestlineTimerDisplay('unclaimed', '01:00')).toEqual({ claimButtonText: 'CLAIM' })
    expect(getQuestlineTimerDisplay('completed', '01:00')).toEqual({ timerText: 'Claimed' })
    expect(getQuestlineTimerDisplay('in_progress', '01:00')).toEqual({ timerText: '01:00' })
    expect(getQuestlineTimerDisplay('expired', '01:00')).toEqual({ timerText: 'Expired' })
  })

  it('returns selected-offer routing data only for offer registry dialogs', () => {
    expect(getSelectableOfferFromIconSlot(chainOfferSlot)).toEqual({
      offerId: 'offer-1',
      offerType: 'chainOffer',
      dialogType: 'chainOffer',
    })
    expect(getSelectableOfferFromIconSlot(randomRewardSlot)).toBeNull()
    expect(getSelectableOfferFromIconSlot({ ...chainOfferSlot, dialogType: 'lottery' })).toBeNull()
  })
})
