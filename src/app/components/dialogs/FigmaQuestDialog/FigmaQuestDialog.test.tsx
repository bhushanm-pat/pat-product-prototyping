import { act, render, waitFor } from '@testing-library/react'
import type { HTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FigmaQuestDialog } from '@/app/components/dialogs/FigmaQuestDialog/FigmaQuestDialog'

const mocks = vi.hoisted(() => ({
  extractQuestlineZip: vi.fn(),
  revokeQuestlineAssetUrls: vi.fn(),
}))

vi.mock('@/app/questline-simulator', () => ({
  statusToAssetKey: () => 'active',
  useQuestlineViewModel: () => ({ isActive: false, visualStyle: 'normal', quests: [] }),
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

vi.mock('./lib/components/QuestlineViewer', () => ({
  QuestlineViewer: () => <div data-testid='questline-viewer' />,
}))

vi.mock('./lib/utils/zipExtractor', () => ({
  extractQuestlineZip: mocks.extractQuestlineZip,
  revokeQuestlineAssetUrls: mocks.revokeQuestlineAssetUrls,
}))

class MockResizeObserver {
  observe() {}
  disconnect() {}
}

describe('FigmaQuestDialog', () => {
  beforeEach(() => {
    mocks.extractQuestlineZip.mockReset()
    mocks.revokeQuestlineAssetUrls.mockReset()
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('aborts the theme fetch when closed during load', async () => {
    let fetchSignal: AbortSignal | undefined
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string | URL | Request, init?: RequestInit) => {
        fetchSignal = init?.signal ?? undefined
        return new Promise(() => undefined)
      }),
    )

    const { rerender } = render(<FigmaQuestDialog isOpen onClose={() => {}} />)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1)
    })

    rerender(<FigmaQuestDialog isOpen={false} onClose={() => {}} />)

    expect(fetchSignal?.aborted).toBe(true)
  })

  it('revokes extracted assets that resolve after unmount', async () => {
    const lateAssets = {
      questlineData: { frameSize: { width: 360, height: 640 }, quests: [] },
      questImages: {},
    }
    let resolveExtract!: (assets: typeof lateAssets) => void
    mocks.extractQuestlineZip.mockReturnValue(
      new Promise((resolve) => {
        resolveExtract = resolve
      }),
    )
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          blob: () => Promise.resolve(new Blob([])),
        }),
      ),
    )

    const { unmount } = render(<FigmaQuestDialog isOpen onClose={() => {}} />)

    await waitFor(() => {
      expect(mocks.extractQuestlineZip).toHaveBeenCalledTimes(1)
    })

    unmount()
    await act(async () => {
      resolveExtract(lateAssets)
      await Promise.resolve()
    })

    expect(mocks.revokeQuestlineAssetUrls).toHaveBeenCalledWith(lateAssets)
  })
})
