import React from 'react'
import { Badge } from '@/backoffice/components/ui'
import type { DrawStatus, PrizeTableStatus, LotteryStatus } from '@/backoffice/data/games/lotteryTypes'

/**
 * Lottery Status Badge per PRD:
 * - Draft = blue (info)
 * - Active (test) = orange (warning)
 * - Active (live) = green (success)
 * - Ended = gray (secondary)
 * - Cancelled = red (destructive)
 */
export const LotteryStatusBadge: React.FC<{
  status: LotteryStatus
  testMode?: boolean
}> = ({ status, testMode = false }) => {
  // Determine variant and label based on status and testMode
  let variant: 'info' | 'warning' | 'success' | 'secondary' | 'destructive'
  let label: string

  switch (status) {
    case 'draft':
      variant = 'info'
      label = 'Draft'
      break
    case 'active':
      if (testMode) {
        variant = 'warning'
        label = 'Active (Test)'
      } else {
        variant = 'success'
        label = 'Active'
      }
      break
    case 'ended':
      variant = 'secondary'
      label = 'Ended'
      break
    case 'cancelled':
      variant = 'destructive'
      label = 'Cancelled'
      break
    default:
      variant = 'secondary'
      label = status
  }

  return <Badge variant={variant}>{label}</Badge>
}

/** @deprecated Use LotteryStatusBadge instead */
export const ActiveBadge: React.FC<{ active: boolean }> = ({ active }) => (
  <Badge variant={active ? 'success' : 'secondary'}>{active ? 'Active' : 'Inactive'}</Badge>
)

/**
 * Renders the Type Badge mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TypeBadge: React.FC<{ type: string }> = ({ type }) => {
  const variant = type === 'one_time' ? 'warning' : 'info'
  const displayText = type === 'one_time' ? 'One-time' : 'Repeating'
  return <Badge variant={variant}>{displayText}</Badge>
}

/**
 * Renders the Draw Status Badge mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DrawStatusBadge: React.FC<{ status: DrawStatus }> = ({ status }) => {
  const variantMap: Record<DrawStatus, 'secondary' | 'info' | 'warning' | 'success' | 'destructive'> = {
    SCHEDULED: 'secondary',
    COLLECTING: 'info',
    DRAWING: 'warning',
    COMPLETED: 'success',
    CANCELLED: 'destructive',
  }
  return <Badge variant={variantMap[status]}>{status}</Badge>
}

/**
 * Renders the Prize Table Status Badge mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PrizeTableStatusBadge: React.FC<{ status: PrizeTableStatus }> = ({ status }) => {
  const variantMap: Record<PrizeTableStatus, 'warning' | 'info' | 'success'> = {
    PENDING: 'warning',
    CONFIGURED: 'info',
    LOCKED: 'success',
  }
  return <Badge variant={variantMap[status]}>{status}</Badge>
}

/**
 * Test Mode Badge for list view column
 * Shows "Yes" (orange) or "No" (gray) indicator
 */
export const TestModeBadge: React.FC<{ testMode: boolean }> = ({ testMode }) => (
  <Badge variant={testMode ? 'warning' : 'secondary'}>{testMode ? 'Yes' : 'No'}</Badge>
)
