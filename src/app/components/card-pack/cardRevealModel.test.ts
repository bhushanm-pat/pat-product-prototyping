import { describe, expect, it } from 'vitest'

import type { FanPosition } from './cardPackTypes'
import {
  FLOAT_DURATION,
  createRarityBurstParticles,
  getFlipCardInteractionState,
  getFlipCardSlotMotion,
  getFloatDelay,
  splitCardRibbonName,
} from './cardRevealModel'

const POSITION: FanPosition = { x: 58, y: 6, rotate: 6 }

describe('cardRevealModel', () => {
  describe('splitCardRibbonName', () => {
    it('keeps short names on one ribbon line', () => {
      expect(splitCardRibbonName('Ruby Ace')).toEqual({
        line1: 'Ruby Ace',
        line2: '',
        multiLine: false,
      })
    })

    it('splits long multi-word names at the midpoint', () => {
      expect(splitCardRibbonName('Golden Dragon Queen')).toEqual({
        line1: 'Golden Dragon',
        line2: 'Queen',
        multiLine: true,
      })
    })

    it('keeps long single-word names on one ribbon line', () => {
      expect(splitCardRibbonName('Thunderstruck')).toEqual({
        line1: 'Thunderstruck',
        line2: '',
        multiLine: false,
      })
    })
  })

  describe('getFlipCardInteractionState', () => {
    it('allows tapping an idle flipped card with a select handler', () => {
      expect(
        getFlipCardInteractionState({
          idle: true,
          flipped: true,
          collected: false,
          hasOnSelect: true,
          selected: false,
          anySelected: false,
        }),
      ).toEqual({
        canTap: true,
        cursor: 'pointer',
        pointerEvents: undefined,
        zIndex: undefined,
      })
    })

    it('keeps a selected card above the fan and pointer styled even while inspected', () => {
      expect(
        getFlipCardInteractionState({
          idle: true,
          flipped: true,
          collected: false,
          hasOnSelect: true,
          selected: true,
          anySelected: true,
        }),
      ).toEqual({
        canTap: true,
        cursor: 'pointer',
        pointerEvents: undefined,
        zIndex: 20,
      })
    })

    it('blocks pointer events for non-selected cards while another card is inspected', () => {
      expect(
        getFlipCardInteractionState({
          idle: true,
          flipped: true,
          collected: false,
          hasOnSelect: true,
          selected: false,
          anySelected: true,
        }),
      ).toEqual({
        canTap: true,
        cursor: undefined,
        pointerEvents: 'none',
        zIndex: undefined,
      })
    })

    it('removes click eligibility from collected cards', () => {
      expect(
        getFlipCardInteractionState({
          idle: true,
          flipped: true,
          collected: true,
          hasOnSelect: true,
          selected: false,
          anySelected: false,
        }),
      ).toMatchObject({
        canTap: false,
        cursor: undefined,
      })
    })
  })

  describe('getFlipCardSlotMotion', () => {
    it('uses the collected fly-away branch first', () => {
      expect(
        getFlipCardSlotMotion({
          collected: true,
          selected: true,
          anySelected: true,
          fanInDone: true,
          position: POSITION,
          collectIndex: 2,
          fanDelay: 0.4,
        }),
      ).toEqual({
        animate: {
          x: [58, 17.4],
          y: [6, -320],
          scale: [1, 0.15],
          opacity: [1, 0],
          rotate: [6, 0],
        },
        transition: { duration: 0.65, delay: 0.16, ease: [0.4, 0, 1, 1] },
      })
    })

    it('uses the selected inspection branch', () => {
      expect(
        getFlipCardSlotMotion({
          collected: false,
          selected: true,
          anySelected: true,
          fanInDone: false,
          position: POSITION,
          collectIndex: 0,
          fanDelay: 0.4,
        }),
      ).toEqual({
        animate: { x: 0, y: -10, scale: 1.4, opacity: 1, rotate: 0 },
        transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
      })
    })

    it('dims unselected cards while any card is inspected', () => {
      expect(
        getFlipCardSlotMotion({
          collected: false,
          selected: false,
          anySelected: true,
          fanInDone: false,
          position: POSITION,
          collectIndex: 0,
          fanDelay: 0.4,
        }),
      ).toEqual({
        animate: { x: 58, y: 6, scale: 0.88, opacity: 0.3, rotate: 6 },
        transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
      })
    })

    it('uses the settled fan branch after fan-in completes', () => {
      expect(
        getFlipCardSlotMotion({
          collected: false,
          selected: false,
          anySelected: false,
          fanInDone: true,
          position: POSITION,
          collectIndex: 0,
          fanDelay: 0.4,
        }),
      ).toEqual({
        animate: { x: 58, y: 6, scale: 1, opacity: 1, rotate: 6 },
        transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
      })
    })

    it('uses the default fan-in branch before fan-in completes', () => {
      expect(
        getFlipCardSlotMotion({
          collected: false,
          selected: false,
          anySelected: false,
          fanInDone: false,
          position: POSITION,
          collectIndex: 0,
          fanDelay: 0.4,
        }),
      ).toEqual({
        animate: { x: 58, y: 6, scale: [0, 1.12, 1], opacity: 1, rotate: 6 },
        transition: { duration: 0.5, delay: 0.4, ease: [0.34, 1.56, 0.64, 1] },
      })
    })
  })

  it('converts bob phase into the existing float delay scale', () => {
    expect(getFloatDelay(Math.PI)).toBe(FLOAT_DURATION / 2)
  })

  it('creates deterministic rarity burst particle counts', () => {
    const first = createRarityBurstParticles(5)
    const second = createRarityBurstParticles(5)

    expect(first).toHaveLength(18)
    expect(createRarityBurstParticles(1)).toHaveLength(6)
    expect(second).toEqual(first)
    expect(first[0]?.id).toBe(0)
    expect(first[0]?.angle).toBeCloseTo(-0.11448961147034425, 6)
    expect(first[0]?.dist).toBeCloseTo(88.17916289888672, 6)
    expect(first[0]?.size).toBeCloseTo(9.056812951472239, 6)
  })
})
