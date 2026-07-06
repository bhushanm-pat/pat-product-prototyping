/**
 * RewardOverlay
 *
 * Renders reward overlays for a single offer's reward slots.
 * Shows either dashed placeholder boxes (when rewards hidden) or
 * SVG-rendered reward icons with text using RewardSlotSvg.
 */

import React from 'react'
import type {
  ChainOfferExport,
  ExtractedChainOfferAssets,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'
import {
  formatRewardAmount,
  formatFreespinValue,
  type RewardAssignments,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/utils/rewardPreview'
import { RewardSlotSvg } from './RewardSlotSvg'

const PLACEHOLDER_BORDER = '1px dashed oklch(from var(--color-info) l c h / 0.7)'
const PLACEHOLDER_BACKGROUND = 'oklch(from var(--color-info) l c h / 0.1)'
const PLACEHOLDER_TEXT = 'oklch(from var(--color-info) l c h / 0.7)'

interface RewardOverlayProps {
  offerKey: string
  offer: ChainOfferExport['offers'][number]
  assets: ExtractedChainOfferAssets
  scale: number
  slotCount: number
  assignments: RewardAssignments
  showRewards: boolean
}

/**
 * Renders the Reward Overlay mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RewardOverlay: React.FC<RewardOverlayProps> = ({
  offerKey,
  offer,
  assets,
  scale,
  slotCount,
  assignments,
  showRewards,
}) => {
  const rewardSlots = offer.rewardSlots
  if (rewardSlots == null) return null

  const offerAssignments = assignments[offerKey]

  // Use the assignment count to pick the matching slot layout variant.
  // The theme provides variants for 1, 2, 3, and 4+ rewards.
  // Fall back to the global slotCount when rewards are hidden (no assignments).
  const effectiveSlotCount = offerAssignments ? Math.min(offerAssignments.length, 4) : slotCount
  const positions = rewardSlots[String(effectiveSlotCount)]
  if (positions == null) return null
  const templates = offer.rewardTemplates

  return (
    <>
      {positions.map((pos, idx) => {
        const assignment = offerAssignments?.[idx]

        if (!showRewards || assignment == null) {
          return (
            <div
              key={`slot-${offerKey}-${String(idx)}`}
              data-testid={`reward-slot-placeholder-${offerKey}-${String(idx)}`}
              style={{
                position: 'absolute',
                left: `${String((pos.x - pos.w / 2) * scale)}px`,
                top: `${String((pos.y - pos.h / 2) * scale)}px`,
                width: `${String(pos.w * scale)}px`,
                height: `${String(pos.h * scale)}px`,
                border: PLACEHOLDER_BORDER,
                backgroundColor: PLACEHOLDER_BACKGROUND,
                borderRadius: `${String(4 * scale)}px`,
                zIndex: 16,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  color: PLACEHOLDER_TEXT,
                  fontSize: `${String(Math.max(10, Math.min(pos.w, pos.h) * 0.35) * scale)}px`,
                  fontWeight: 700,
                }}
              >
                {idx + 1}
              </span>
            </div>
          )
        }

        const entry = templates?.[assignment.type]
        const templateIcons = assets.rewardTemplateIcons[offerKey]
        const iconUrl = templateIcons?.[assignment.type]

        if (!iconUrl) return null

        const scaledSlotW = pos.w * scale
        const scaledSlotH = pos.h * scale

        // Dynamic types (rr, xp) without a template entry — show just the icon
        if (!entry) {
          return (
            <div
              key={`reward-${offerKey}-${String(idx)}`}
              data-testid={`reward-icon-${offerKey}-${String(idx)}`}
              style={{
                position: 'absolute',
                left: `${String((pos.x - pos.w / 2) * scale)}px`,
                top: `${String((pos.y - pos.h / 2) * scale)}px`,
                width: `${String(scaledSlotW)}px`,
                height: `${String(scaledSlotH)}px`,
                zIndex: 16,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={iconUrl}
                alt={assignment.type.toUpperCase()}
                style={{
                  width: scaledSlotW * 0.7,
                  height: scaledSlotH * 0.7,
                  objectFit: 'contain',
                  opacity: 0.8,
                }}
                draggable={false}
              />
            </div>
          )
        }

        const displayTexts: Record<string, string> = {}
        for (const textKey of Object.keys(entry.texts)) {
          const text =
            textKey === 'value' && assignment.type === 'freespins'
              ? formatFreespinValue(assignment)
              : formatRewardAmount(assignment)
          if (text !== '') displayTexts[textKey] = text
        }

        return (
          <div
            key={`reward-${offerKey}-${String(idx)}`}
            data-testid={`reward-slot-${offerKey}-${String(idx)}`}
            style={{
              position: 'absolute',
              left: `${String((pos.x - pos.w / 2) * scale)}px`,
              top: `${String((pos.y - pos.h / 2) * scale)}px`,
              width: `${String(scaledSlotW)}px`,
              height: `${String(scaledSlotH)}px`,
              zIndex: 16,
              pointerEvents: 'none',
            }}
          >
            <RewardSlotSvg
              entry={entry}
              iconUrl={iconUrl}
              displayTexts={displayTexts}
              displayWidth={scaledSlotW}
              displayHeight={scaledSlotH}
              idPrefix={`reward-${offerKey}-${String(idx)}`}
            />
          </div>
        )
      })}
    </>
  )
}
