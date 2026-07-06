import { act, render, waitFor } from '@testing-library/react'
import type { HTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FigmaChainOfferDialog } from '@/app/components/dialogs/FigmaChainOfferDialog/FigmaChainOfferDialog'

const mocks = vi.hoisted(() => ({
  brandId: 'playfame',
  chainOfferConfig: { visualStyle: 'figma-dynamic' },
  extractChainOfferZip: vi.fn(),
  revokeChainOfferAssets: vi.fn(),
}))

vi.mock('@/app/brands', () => ({
  useBrandId: () => mocks.brandId,
}))

vi.mock('@/app/chainoffer-simulator', () => ({
  useChainOfferConfig: () => mocks.chainOfferConfig,
  useChainOfferViewModel: () => ({ isActive: false, expiresAt: 0, items: [] }),
}))

vi.mock('@/app/stores/core/useAnimationParametersStore', () => ({
  useAnimationParametersActions: () => ({ getParameters: () => ({}) }),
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

vi.mock('@/app/hooks/countdown/useCountdownTimer', () => ({
  useCountdownTimer: () => '00:00',
}))

vi.mock('@/app/components/ui', () => {
  const Modal = Object.assign(
    ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) => (isOpen ? <div>{children}</div> : null),
    {
      Content: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    },
  )

  return {
    Modal,
    Text: ({ children, ...props }: HTMLAttributes<HTMLSpanElement>) => <span {...props}>{children}</span>,
  }
})

vi.mock('./lib/components/ChainOfferViewer', () => ({
  ChainOfferViewer: () => <div data-testid='chain-offer-viewer' />,
}))

vi.mock('./lib/utils/zipExtractor', () => ({
  extractChainOfferZip: mocks.extractChainOfferZip,
  revokeChainOfferAssets: mocks.revokeChainOfferAssets,
}))

class MockResizeObserver {
  observe() {}
  disconnect() {}
}

describe('FigmaChainOfferDialog', () => {
  beforeEach(() => {
    mocks.brandId = 'playfame'
    mocks.chainOfferConfig = { visualStyle: 'figma-dynamic' }
    mocks.extractChainOfferZip.mockReset()
    mocks.revokeChainOfferAssets.mockReset()
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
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

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads the Jackpota classic Figma theme for Jackpota classic chain offers', async () => {
    mocks.brandId = 'jackpota'
    mocks.chainOfferConfig = { visualStyle: 'figma' }
    mocks.extractChainOfferZip.mockResolvedValue({
      chainOfferData: { frameSize: { width: 324, height: 439 }, offers: [] },
      backgroundImage: 'blob:jackpota',
    })

    render(<FigmaChainOfferDialog isOpen onClose={() => {}} />)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled()
    })
    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe('/assets/chain-offer-theme-jackpota.zip')
  })

  it('revokes extracted assets that resolve after unmount', async () => {
    const lateAssets = {
      chainOfferData: { frameSize: { width: 360, height: 640 }, offers: [] },
      backgroundImage: 'blob:late',
    }
    let resolveExtract!: (assets: typeof lateAssets) => void
    mocks.extractChainOfferZip.mockReturnValue(
      new Promise((resolve) => {
        resolveExtract = resolve
      }),
    )

    const { unmount } = render(<FigmaChainOfferDialog isOpen onClose={() => {}} />)

    await waitFor(() => {
      expect(mocks.extractChainOfferZip).toHaveBeenCalledTimes(1)
    })

    unmount()
    await act(async () => {
      resolveExtract(lateAssets)
      await Promise.resolve()
    })

    expect(mocks.revokeChainOfferAssets).toHaveBeenCalledWith(lateAssets)
  })
})
