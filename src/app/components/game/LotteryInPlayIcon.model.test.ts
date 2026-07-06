import { describe, expect, it } from 'vitest'
import {
  createLotteryTicketParticle,
  getLotteryInPlayViewState,
  getLotteryTicketDelta,
} from './LotteryInPlayIcon.model'

describe('LotteryInPlayIcon.model', () => {
  it('maps lottery UI states to front image, timer, and pulse state', () => {
    expect([
      getLotteryInPlayViewState('collecting', '12:00', '01:00'),
      getLotteryInPlayViewState('draw_available', '12:00', '01:00'),
      getLotteryInPlayViewState('claim_available', '12:00', ''),
      getLotteryInPlayViewState('claim_available', '12:00', '00:30'),
    ]).toEqual([
      {
        frontImageKind: 'collectingFront',
        hasClaim: false,
        hasDrawToView: false,
        isCollecting: true,
        shouldPulse: false,
        timerText: '12:00',
      },
      {
        frontImageKind: 'draw',
        hasClaim: false,
        hasDrawToView: true,
        isCollecting: false,
        shouldPulse: true,
        timerText: undefined,
      },
      {
        frontImageKind: 'win',
        hasClaim: true,
        hasDrawToView: false,
        isCollecting: false,
        shouldPulse: true,
        timerText: undefined,
      },
      {
        frontImageKind: 'win',
        hasClaim: true,
        hasDrawToView: false,
        isCollecting: false,
        shouldPulse: true,
        timerText: '00:30',
      },
    ])
  })

  it('emits only positive ticket deltas for particle animations', () => {
    expect([getLotteryTicketDelta(5, 3), getLotteryTicketDelta(3, 5), getLotteryTicketDelta(3, 3)]).toEqual([2, 0, 0])
  })

  it('anchors ticket particles to the horizontal center and bottom of the widget', () => {
    expect(createLotteryTicketParticle(7, 2, { left: 10, width: 90, bottom: 50 })).toEqual({
      id: 7,
      amount: 2,
      x: 55,
      y: 50,
    })
  })
})
