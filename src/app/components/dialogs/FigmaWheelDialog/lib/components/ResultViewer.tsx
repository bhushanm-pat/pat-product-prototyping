/**
 * ResultViewer Component
 *
 * Renders the result view after wheel spin completes.
 * Matches production RewardContent layout:
 * - Fixed-width modal (no wheel-scale factor)
 * - Centered header image
 * - Prize components in PrizeBox wrappers
 * - ThemedButton for actions
 */

import React from 'react'
import type { ExtractedAssets, ResultViewMode, RewardRowData } from '../types'
import { HeaderRenderer } from './renderers/HeaderRenderer'
import { sx } from '@/shared/utils/sx'
import { ResultRewardContent } from './ResultViewer.parts'

// ============================================================================
// ResultViewer Props & Component
// ============================================================================

interface ResultViewerProps {
  assets: ExtractedAssets
  wheelWidth: number
  wheelHeight: number
  viewMode: ResultViewMode
  rewardRows?: RewardRowData[]
  buttonText?: string
  onButtonClick?: () => void
  discountPercent?: number
}

/**
 * Renders the Result Viewer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ResultViewer: React.FC<ResultViewerProps> = ({
  assets,
  viewMode,
  rewardRows = [],
  buttonText,
  onButtonClick,
  discountPercent = 200,
}) => {
  const wheelData = assets.wheelData

  const headerState = viewMode === 'No Win' ? 'fail' : 'success'
  const headerImage = headerState === 'success' ? assets.headerImages?.success : assets.headerImages?.fail
  const hasWon = viewMode !== 'No Win'

  const finalButtonText = buttonText ?? (hasWon ? 'COLLECT' : 'CLOSE')

  return (
    <div
      data-testid='result-viewer'
      style={sx({
        background: 'transparent',
        border: 'none',
        boxShadow: 'none',
        width: '480px',
        maxWidth: '100%',
        maxHeight: '100%',
        padding: '24px',
        overflowY: 'auto',
        position: 'relative',
        animation: 'figmaResultSlideIn 0.4s ease-out',
        boxSizing: 'border-box',
      })}
    >
      <style>
        {`
          @keyframes figmaResultSlideIn {
            from { opacity: 0; transform: scale(0.9) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}
      </style>

      {/* Header */}
      <HeaderRenderer
        header={wheelData.header}
        currentState={headerState}
        scale={1}
        headerImage={headerImage}
        centered
      />

      {/* Result Content */}
      <div
        style={sx({
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          alignItems: 'center',
          width: '100%',
          boxSizing: 'border-box',
        })}
      >
        <ResultRewardContent
          assets={assets}
          discountPercent={discountPercent}
          finalButtonText={finalButtonText}
          hasWon={hasWon}
          onButtonClick={onButtonClick}
          rewardRows={rewardRows}
          viewMode={viewMode}
        />
      </div>
    </div>
  )
}
