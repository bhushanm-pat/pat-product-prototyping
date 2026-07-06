import { describe, expect, it } from 'vitest'
import { lotteries, lotteryDraws } from '@/backoffice/data'
import type { Lottery, LotteryDraw } from '@/backoffice/data/games/lotteryTypes'
import {
  getCancelImpactSummary,
  getCancelTypeLabel,
  getClaimExpirationLabel,
  getGoldenTicketThresholdLabel,
  getLotteryDetailDates,
  getLotteryDrawStats,
  getLotteryStateFlags,
} from '@/backoffice/components/pages/lotteries/lotteryDetailViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const makeLottery = (overrides: Partial<Lottery> = {}): Lottery => ({
  ...first(lotteries, 'lottery'),
  id: 77,
  status: 'active',
  testMode: false,
  participantCount: 12,
  startAt: '2026-06-07T10:00:00.000Z',
  endAt: null,
  claimExpirationMinutes: 1440,
  goldenTicketThreshold: 100,
  cancelledAt: undefined,
  cancelledBy: undefined,
  cancelType: undefined,
  createdAt: '2026-06-01T10:00:00.000Z',
  modifiedAt: '2026-06-02T10:00:00.000Z',
  ...overrides,
})

const makeDraw = (overrides: Partial<LotteryDraw> = {}): LotteryDraw => ({
  ...first(lotteryDraws, 'lotteryDraw'),
  id: 1,
  templateId: 77,
  status: 'SCHEDULED',
  ...overrides,
})

describe('lotteryDetailViewModel', () => {
  it('counts total and active draws for a lottery', () => {
    expect(
      getLotteryDrawStats(77, [
        makeDraw({ id: 1, templateId: 77, status: 'COMPLETED' }),
        makeDraw({ id: 2, templateId: 77, status: 'SCHEDULED' }),
        makeDraw({ id: 3, templateId: 88, status: 'SCHEDULED' }),
      ]),
    ).toEqual({
      drawCount: 2,
      activeDrawCount: 1,
    })
  })

  it('builds lifecycle flags used by lottery actions', () => {
    expect({
      draft: getLotteryStateFlags(makeLottery({ status: 'draft', participantCount: 0 })),
      activeLive: getLotteryStateFlags(makeLottery({ status: 'active', testMode: false, participantCount: 5 })),
      activeTest: getLotteryStateFlags(makeLottery({ status: 'active', testMode: true, participantCount: 5 })),
      ended: getLotteryStateFlags(makeLottery({ status: 'ended', participantCount: 5 })),
    }).toEqual({
      draft: {
        isDraft: true,
        isActive: false,
        isEnded: false,
        isCancelled: false,
        isTerminalState: false,
        hasRealParticipants: false,
        canCancel: false,
      },
      activeLive: {
        isDraft: false,
        isActive: true,
        isEnded: false,
        isCancelled: false,
        isTerminalState: false,
        hasRealParticipants: true,
        canCancel: true,
      },
      activeTest: {
        isDraft: false,
        isActive: true,
        isEnded: false,
        isCancelled: false,
        isTerminalState: false,
        hasRealParticipants: true,
        canCancel: false,
      },
      ended: {
        isDraft: false,
        isActive: false,
        isEnded: true,
        isCancelled: false,
        isTerminalState: true,
        hasRealParticipants: true,
        canCancel: false,
      },
    })
  })

  it('formats detail dates with indefinite end-date fallback', () => {
    const lottery = makeLottery()

    expect(getLotteryDetailDates(lottery)).toEqual({
      cancelledAt: '',
      startAt: new Date(lottery.startAt).toLocaleString(),
      endAt: 'No end date (indefinite)',
      createdAt: new Date(lottery.createdAt).toLocaleString(),
      modifiedAt: new Date(lottery.modifiedAt).toLocaleString(),
    })
  })

  it('formats cancellation, threshold, and claim-expiration labels', () => {
    expect({
      hardCancel: getCancelTypeLabel('hard'),
      softCancel: getCancelTypeLabel('soft'),
      unsetCancel: getCancelTypeLabel(undefined),
      threshold: getGoldenTicketThresholdLabel(100),
      unsetThreshold: getGoldenTicketThresholdLabel(null),
      claimExpiration: getClaimExpirationLabel(90),
    }).toEqual({
      hardCancel: 'Hard Cancel (rewards voided)',
      softCancel: 'Soft Cancel (rewards claimable)',
      unsetCancel: 'Soft Cancel (rewards claimable)',
      threshold: '100 normal = 1 golden',
      unsetThreshold: 'Not set',
      claimExpiration: '90 minutes (2 hours)',
    })
  })

  it('builds cancel impact labels', () => {
    expect({
      soft: getCancelImpactSummary(makeLottery({ participantCount: 1 }), 1, 'soft'),
      hard: getCancelImpactSummary(makeLottery({ participantCount: 1200 }), 3, 'hard'),
    }).toEqual({
      soft: {
        activeDraws: '1 active draw will be cancelled',
        participants: '1 participant affected',
        shouldWarnUnclaimedRewards: false,
      },
      hard: {
        activeDraws: '3 active draws will be cancelled',
        participants: '1,200 participants affected',
        shouldWarnUnclaimedRewards: true,
      },
    })
  })
})
