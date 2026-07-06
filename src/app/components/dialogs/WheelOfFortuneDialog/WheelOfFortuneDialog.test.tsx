import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DAILY_WHEEL_REWARD } from '@/app/data/mockRandomRewards'
import { WheelOfFortuneDialog } from './WheelOfFortuneDialog'
import { m as MotionEl } from 'motion/react'

vi.mock('@/app/brands')
vi.mock('@/app/providers')

vi.mock('@/app/hooks/useImageLoader', () => ({
  useImageLoader: () => ({ configMap: {}, loaded: true }),
}))

vi.mock('@/app/data/wheelThemes', () => ({
  getWheelTheme: () => ({
    wheelIcons: {},
    wheelTheme: {},
    wheelConfig: {},
    titleImage: '',
  }),
}))

vi.mock('@/app/animations/revealAnimations', () => ({
  getRevealAnimation: () => ({
    containerVariants: { hidden: {}, visible: {} },
    layer1Variants: { hidden: {}, visible: {} },
    layer2Variants: { hidden: {}, visible: {} },
  }),
}))

vi.mock('@/app/stores/core/useAnimationParametersStore', () => ({
  useAnimationParametersActions: () => ({
    getParameters: () => ({}),
  }),
}))

vi.mock('@/app/utils/applyAnimationParameters', () => ({
  applyAnimationParameters: (base: unknown) => base,
}))

vi.mock('./ResultOverlay', () => ({
  ResultOverlay: ({ onClaim }: { onClaim: () => void }) => (
    <MotionEl.button type='button' onClick={onClaim}>
      Claim
    </MotionEl.button>
  ),
}))

vi.mock('./Wheel', () => ({
  Wheel: (props: { onAnimationEnd?: () => void; onSpinStart?: () => void }) => {
    const { onAnimationEnd, onSpinStart } = props
    return (
      <div>
        <MotionEl.button type='button' onClick={onSpinStart}>
          Trigger Spin Start
        </MotionEl.button>
        <MotionEl.button type='button' onClick={onAnimationEnd}>
          Trigger Animation End
        </MotionEl.button>
      </div>
    )
  },
}))

describe('WheelOfFortuneDialog', () => {
  it('calls onSpinStart when wheel emits spin-start event', () => {
    const onSpinStart = vi.fn()

    render(
      <WheelOfFortuneDialog
        isOpen={true}
        reward={DAILY_WHEEL_REWARD}
        onClose={() => {}}
        onSpinStart={onSpinStart}
        onComplete={() => {}}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Trigger Spin Start' }))
    expect(onSpinStart).toHaveBeenCalledTimes(1)
  })

  it('does not call onSpinStart when only animation-end event fires', () => {
    const onSpinStart = vi.fn()

    render(
      <WheelOfFortuneDialog
        isOpen={true}
        reward={DAILY_WHEEL_REWARD}
        onClose={() => {}}
        onSpinStart={onSpinStart}
        onComplete={() => {}}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Trigger Animation End' }))
    expect(onSpinStart).not.toHaveBeenCalled()
  })

  it('reveals result overlay only after animation-end delay', () => {
    vi.useFakeTimers()

    try {
      render(
        <WheelOfFortuneDialog
          isOpen={true}
          reward={DAILY_WHEEL_REWARD}
          onClose={() => {}}
          onSpinStart={() => {}}
          onComplete={() => {}}
        />,
      )

      expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'Trigger Animation End' }))
      expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull()

      act(() => {
        vi.advanceTimersByTime(499)
      })
      expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull()

      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(screen.getByRole('button', { name: 'Claim' })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
