import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DAILY_WHEEL_REWARD } from '@/app/data/mockRandomRewards'
import { FigmaWheelDialog } from './FigmaWheelDialog'
import { m as MotionEl } from 'motion/react'

const mockState = vi.hoisted(() => ({
  lastResultViewerProps: null as null | { discountPercent?: number },
  extractWheelZip: vi.fn(),
  revokeAssetUrls: vi.fn(),
}))

vi.mock('@/app/providers')

vi.mock('@/app/stores/core/useAnimationParametersStore', () => ({
  useAnimationTypeParameters: () => ({}),
}))

vi.mock('@/app/animations/revealAnimations', () => ({
  getRevealAnimation: () => ({
    containerVariants: { hidden: {}, visible: {} },
    layer1Variants: { hidden: {}, visible: {} },
    layer2Variants: { hidden: {}, visible: {} },
  }),
}))

vi.mock('@/app/utils/applyAnimationParameters', () => ({
  applyAnimationParameters: (base: unknown) => base,
}))

vi.mock('./lib', () => ({
  extractWheelZip: mockState.extractWheelZip,
  revokeAssetUrls: mockState.revokeAssetUrls,
  WheelViewer: (props: { onSpinStart?: () => void; onSpinComplete?: (segmentIndex: number) => void }) => {
    const { onSpinStart, onSpinComplete } = props
    return (
      <div>
        <MotionEl.button type='button' onClick={onSpinStart}>
          Trigger Spin Start
        </MotionEl.button>
        <MotionEl.button type='button' onClick={() => onSpinComplete?.(0)}>
          Trigger Spin Complete
        </MotionEl.button>
      </div>
    )
  },
  ResultViewer: (props: { onButtonClick: () => void; discountPercent?: number }) => {
    mockState.lastResultViewerProps = { discountPercent: props.discountPercent }
    return (
      <MotionEl.button type='button' onClick={props.onButtonClick}>
        Collect
      </MotionEl.button>
    )
  },
}))

describe('FigmaWheelDialog', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  beforeEach(() => {
    mockState.lastResultViewerProps = null
    mockState.extractWheelZip.mockReset()
    mockState.extractWheelZip.mockResolvedValue({ wheelData: { frameSize: { width: 366, height: 576 } } })
    mockState.revokeAssetUrls.mockReset()
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          blob: () => Promise.resolve(new Blob([])),
        }),
      ),
    )
  })

  it('calls onSpinStart when wheel emits spin-start event', async () => {
    const onSpinStart = vi.fn()

    render(
      <FigmaWheelDialog
        isOpen={true}
        reward={{ ...DAILY_WHEEL_REWARD, theme: 'figma_wheel' }}
        onClose={() => {}}
        onSpinStart={onSpinStart}
        onComplete={() => {}}
      />,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Trigger Spin Start' }))
    expect(onSpinStart).toHaveBeenCalledTimes(1)
  })

  it('does not call onSpinStart when only spin-complete event fires', async () => {
    const onSpinStart = vi.fn()

    render(
      <FigmaWheelDialog
        isOpen={true}
        reward={{ ...DAILY_WHEEL_REWARD, theme: 'figma_wheel' }}
        onClose={() => {}}
        onSpinStart={onSpinStart}
        onComplete={() => {}}
      />,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Trigger Spin Complete' }))
    expect(onSpinStart).not.toHaveBeenCalled()
  })

  it('passes 0 discount to result viewer when purchase-offer discount is missing', async () => {
    const purchaseRewardWithoutDiscount = {
      ...DAILY_WHEEL_REWARD,
      theme: 'figma_wheel' as const,
      winningItemIndex: 0,
      prizeTable: {
        ...DAILY_WHEEL_REWARD.prizeTable,
        items: [
          {
            code: 'purchase-item',
            name: 'Purchase Item',
            rank: 0,
            probability: 1,
            prizes: [{ code: 'purchase_offer', featureKey: 'purchase_offer' as const, data: {} }],
          },
        ],
      },
    }

    render(
      <FigmaWheelDialog
        isOpen={true}
        reward={purchaseRewardWithoutDiscount}
        onClose={() => {}}
        onComplete={() => {}}
      />,
    )

    const triggerSpinComplete = await screen.findByRole('button', { name: 'Trigger Spin Complete' })
    vi.useFakeTimers()
    fireEvent.click(triggerSpinComplete)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(screen.getByRole('button', { name: 'Collect' })).toBeInTheDocument()

    expect(mockState.lastResultViewerProps?.discountPercent).toBe(0)
  })

  it('revokes extracted assets that resolve after unmount', async () => {
    const lateAssets = { wheelData: { frameSize: { width: 366, height: 576 } }, backgroundImage: 'blob:late' }
    let resolveExtract!: (assets: typeof lateAssets) => void
    mockState.extractWheelZip.mockReturnValue(
      new Promise((resolve) => {
        resolveExtract = resolve
      }),
    )

    const { unmount } = render(
      <FigmaWheelDialog
        isOpen={true}
        reward={{ ...DAILY_WHEEL_REWARD, theme: 'figma_wheel' }}
        onClose={() => {}}
        onComplete={() => {}}
      />,
    )

    await waitFor(() => {
      expect(mockState.extractWheelZip).toHaveBeenCalledTimes(1)
    })

    unmount()
    await act(async () => {
      resolveExtract(lateAssets)
      await Promise.resolve()
    })

    expect(mockState.revokeAssetUrls).toHaveBeenCalledWith(lateAssets)
  })
})
