import { describe, expect, it } from 'vitest'
import { LOW_FUNDS_THRESHOLD_SC } from '@/app/data/getLowFundsOffers'
import {
  shouldShowEntryLowFundsPrompt,
  shouldShowGameplayLowFundsPrompt,
} from '@/app/hooks/game-page/useGameLowFundsPrompt'

describe('low-funds prompt decisions', () => {
  it('schedules the entry prompt only for an unseen low balance with no open dialog', () => {
    expect(
      shouldShowEntryLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: false,
        isDialogOpen: false,
      }),
    ).toBe(true)

    expect(
      shouldShowEntryLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC,
        hasShownLowFunds: false,
        isDialogOpen: false,
      }),
    ).toBe(false)
    expect(
      shouldShowEntryLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: true,
        isDialogOpen: false,
      }),
    ).toBe(false)
    expect(
      shouldShowEntryLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: false,
        isDialogOpen: true,
      }),
    ).toBe(false)
  })

  it('schedules the gameplay prompt only when balance crosses below the threshold', () => {
    expect(
      shouldShowGameplayLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: false,
        isDialogOpen: false,
        previousBalance: LOW_FUNDS_THRESHOLD_SC,
      }),
    ).toBe(true)

    expect(
      shouldShowGameplayLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: false,
        isDialogOpen: false,
        previousBalance: LOW_FUNDS_THRESHOLD_SC - 1,
      }),
    ).toBe(false)
    expect(
      shouldShowGameplayLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC,
        hasShownLowFunds: false,
        isDialogOpen: false,
        previousBalance: LOW_FUNDS_THRESHOLD_SC,
      }),
    ).toBe(false)
    expect(
      shouldShowGameplayLowFundsPrompt({
        balance: LOW_FUNDS_THRESHOLD_SC - 1,
        hasShownLowFunds: true,
        isDialogOpen: false,
        previousBalance: LOW_FUNDS_THRESHOLD_SC,
      }),
    ).toBe(false)
  })
})
