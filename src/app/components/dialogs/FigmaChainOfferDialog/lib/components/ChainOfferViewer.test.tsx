import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChainOfferViewer } from '@/app/components/dialogs/FigmaChainOfferDialog/lib/components/ChainOfferViewer'
import type {
  ChainOfferExport,
  ExtractedChainOfferAssets,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'

const chainOfferData: ChainOfferExport = {
  chainOfferId: 'test-chain',
  frameSize: { width: 324, height: 439 },
  background: { exportUrl: 'background.webp' },
  offers: [],
  buttons: [],
  exportedAt: '2026-06-09T00:00:00.000Z',
  metadata: { version: '1' },
}

const assets: ExtractedChainOfferAssets = {
  chainOfferData,
  offerImages: {},
  buttonIcons: {},
  foregroundImages: {},
  rewardTemplateIcons: {},
}

describe('ChainOfferViewer', () => {
  it('renders an icon-only SVG close button', () => {
    render(
      <ChainOfferViewer
        chainOfferData={chainOfferData}
        assets={assets}
        chainOfferWidth={324}
        chainOfferHeight={439}
        onClose={vi.fn()}
      />,
    )

    const closeButton = screen.getByTestId('chain-offer-viewer-close')

    expect(closeButton).toHaveAccessibleName('Close')
    expect(closeButton).not.toHaveTextContent('Close')
    expect(closeButton).toHaveStyle({
      minHeight: '44px',
      minWidth: '44px',
    })
  })
})
