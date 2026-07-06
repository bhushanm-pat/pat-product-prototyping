import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { InPlayHeaderIcon } from './InPlayHeaderIcon'

const MotionWrapper = ({ children }: { children: React.ReactNode }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
)

describe('InPlayHeaderIcon', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not start flip interval when enableFlip is false', () => {
    vi.useFakeTimers()
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval')

    render(
      <MotionWrapper>
        <InPlayHeaderIcon icon='/assets/images/home-features/Chain Offer.webp' alt='Chain Offer' timerText='00:59' />
      </MotionWrapper>,
    )

    expect(setIntervalSpy).not.toHaveBeenCalled()
  })

  it('starts flip interval when enableFlip is true', () => {
    vi.useFakeTimers()
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval')

    render(
      <MotionWrapper>
        <InPlayHeaderIcon
          icon='/assets/images/home-features/Chain Offer.webp'
          alt='Chain Offer'
          timerText='00:59'
          enableFlip={true}
        />
      </MotionWrapper>,
    )

    const call = setIntervalSpy.mock.calls.find((args) => args[1] === 7000)
    expect(call).toHaveLength(2)
  })

  it('compacts hour-long countdown text so game headers do not collide', () => {
    render(
      <MotionWrapper>
        <InPlayHeaderIcon icon='/assets/images/home-features/Chain Offer.webp' alt='Chain Offer' timerText='23:59:55' />
      </MotionWrapper>,
    )

    expect(screen.getByText('23:59')).toBeInTheDocument()
    expect(screen.queryByText('23:59:55')).not.toBeInTheDocument()
  })

  it('shows claim text instead of the compact timer when rewards are claimable', () => {
    render(
      <MotionWrapper>
        <InPlayHeaderIcon
          icon='/assets/images/home-features/Chain Offer.webp'
          alt='Chain Offer'
          timerText='00:59:55'
          claimButtonText='CLAIM'
        />
      </MotionWrapper>,
    )

    expect(screen.getByText('CLAIM')).toBeInTheDocument()
    expect(screen.queryByText('59:55')).not.toBeInTheDocument()
  })

  it('renders placeholder copy instead of the image alt in placeholder mode', () => {
    render(
      <MotionWrapper>
        <InPlayHeaderIcon
          icon='/assets/images/home-features/Chain Offer.webp'
          alt='Chain Offer'
          isPlaceholder={true}
          placeholderText='Mystery'
        />
      </MotionWrapper>,
    )

    expect(screen.getByRole('button', { name: 'Chain Offer' })).toBeInTheDocument()
    expect(screen.getByText('Mystery')).toBeInTheDocument()
    expect(screen.queryByAltText('Chain Offer')).not.toBeInTheDocument()
  })
})
