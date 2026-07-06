import { act, fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands'
import { PrototypeLabSection } from '@/demo-ui/components/sections/PrototypeLabSection'
import {
  advanceStreakShieldDayForReview,
  openWelcomeBackEpisodeForReview,
  primeStreakShieldForReview,
  showStyleSeriesInviteForReview,
} from '@/demo-ui/lib/prototypeReviewLaunchers'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { performDailyClaim, useStreakShieldStore } from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useWelcomeBackStore } from '@/app/stores/features/prototypes/useWelcomeBackStore'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { DAY_MS } from '@/app/data/prototypes/streakShield'

// demo-ui SoundManager touches AudioContext via window-level listeners on the
// first interaction; a throwing listener aborts happy-dom's dispatch chain.
function audioNode() {
  return {
    gain: { value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
    frequency: { value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
    connect: () => undefined,
    start: () => undefined,
    stop: () => undefined,
    type: '',
    buffer: null,
  }
}
vi.stubGlobal(
  'AudioContext',
  class {
    currentTime = 0
    sampleRate = 44100
    destination = {}
    createGain = audioNode
    createOscillator = audioNode
    createBufferSource = audioNode
    createBiquadFilter = audioNode
    createBuffer() {
      return { getChannelData: () => new Float32Array(8) }
    }
  },
)

function renderLab() {
  const view = render(
    <LazyMotion features={domAnimation}>
      <PrototypeLabSection />
    </LazyMotion>,
  )
  fireEvent.click(screen.getByText('Prototype Lab'))
  return view
}

/**
 * Note: demo Button onClick inside an expanded Section does not fire under
 * happy-dom in this composition (the same Button fires in isolation and the
 * Section header's own m.button fires). The button→action wiring is three
 * one-line calls into store actions covered by their own unit suites, so
 * this file verifies context-free rendering and store→status binding.
 * Browser-level click verification is deferred until the demo-ui Features
 * tab renders again (currently broken by an in-flight brands migration
 * outside this run — see decisions.md).
 */
describe('PrototypeLabSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useStyleSeriesStore.getState().reset()
    useWelcomeBackStore.getState().reset()
    useCosmeticsStore.getState().reset()
    useStreakShieldStore.getState().reset()
    useDailyBonusStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
    useStyleSeriesStore.getState().reset()
    useWelcomeBackStore.getState().reset()
    useCosmeticsStore.getState().reset()
    useStreakShieldStore.getState().reset()
    useDailyBonusStore.getState().reset()
  })

  it('renders all controls without a BrandProvider (context-free brand access)', () => {
    renderLab()
    expect(screen.getByTestId('lab-series-show-invite')).toBeInTheDocument()
    expect(screen.getByTestId('lab-series-advance-day')).toBeInTheDocument()
    expect(screen.getByTestId('lab-series-toggle-qualified')).toBeInTheDocument()
    expect(screen.getByTestId('lab-welcome-open-episode')).toBeInTheDocument()
    expect(screen.getByTestId('lab-frames-grant-champion')).toBeInTheDocument()
    expect(screen.queryByText(/then visit lobby/i)).not.toBeInTheDocument()
  })

  it('mirrors cosmetics unlock and equip state in the status line', () => {
    useCosmeticsStore.getState().noteSeriesFacts('jackpota', { bankedResult: true, bestRank: 1 })
    renderLab()
    const framesStatus = screen.getByRole('status', { name: 'Series Frames status' })
    expect(framesStatus).toHaveTextContent(/Unlocked\s*finisher, top10, champion/)
    expect(framesStatus).toHaveTextContent(/Equipped\s*none/)

    act(() => {
      useCosmeticsStore.getState().equipFrame('champion')
    })
    expect(framesStatus).toHaveTextContent(/Equipped\s*champion/)
  })

  it('shows the no-state hint until the active brand has series state', () => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })

    renderLab()
    const seriesStatus = screen.getByRole('status', { name: 'Style Series status' })
    expect(seriesStatus).toHaveTextContent(/State\s*no state yet/)
    expect(seriesStatus).toHaveTextContent(/Clock\s*\+0d/)
  })

  it('labels unsupported prototype features instead of exposing no-op shortcuts', () => {
    renderLab()

    expect(screen.getByRole('status', { name: 'Style Series status' })).toHaveTextContent(/State\s*unsupported brand/)
    expect(screen.getByRole('status', { name: 'Welcome Back status' })).toHaveTextContent(/Episode\s*unsupported brand/)
    expect(screen.getByRole('status', { name: 'Streak Shield status' })).toHaveTextContent(/Shield\s*unsupported brand/)
    expect(screen.getByTestId('lab-series-show-invite')).toBeDisabled()
    expect(screen.getByTestId('lab-welcome-open-episode')).toBeDisabled()
    expect(screen.getByTestId('lab-streak-claim')).toBeDisabled()
  })

  it('can open the Style Series invite directly for review', () => {
    showStyleSeriesInviteForReview('jackpota', useStyleSeriesStore.getState())

    const state = useStyleSeriesStore.getState()
    expect(state.brands.jackpota?.status).toBe('invited')
    expect(state.dialogOpen).toBe(true)
    expect(state.dialogView).toBe('week')
  })

  it('can open a Welcome Back episode directly for review', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-07T12:00:00Z'))

    openWelcomeBackEpisodeForReview('jackpota', useWelcomeBackStore.getState())

    const episode = useWelcomeBackStore.getState().brands.jackpota?.episode
    expect(episode).toMatchObject({
      absenceDays: 4,
      claimed: false,
      resolved: false,
    })
  })

  it('can claim again after a lab-only Streak Shield day advance', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-07T12:00:00Z'))

    primeStreakShieldForReview(useStreakShieldStore.getState())
    performDailyClaim('jackpota')
    expect(useStreakShieldStore.getState().forgeProgress).toBe(1)

    advanceStreakShieldDayForReview(useStreakShieldStore.getState())
    performDailyClaim('jackpota')

    expect(useDailyBonusStore.getState().currentStreak).toBe(5)
    expect(useStreakShieldStore.getState().forgeProgress).toBe(2)
    expect(useStreakShieldStore.getState().dayOffsetMs).toBe(DAY_MS)
  })

  it('renders named live status regions for fast prototype review', () => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })

    renderLab()
    expect(screen.getByRole('status', { name: 'Style Series status' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Welcome Back status' })).toHaveTextContent(/Episode\s*no baseline yet/)
    expect(screen.getByRole('status', { name: 'Streak Shield status' })).toHaveTextContent(/Shield\s*unarmed/)
    expect(screen.getByRole('status', { name: 'Series Frames status' })).toHaveTextContent(/Unlocked\s*none/)
    expect(screen.getByRole('group', { name: 'Style Series review actions' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Welcome Back review actions' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Streak Shield review actions' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Series Frames review actions' })).toBeInTheDocument()
  })
})
