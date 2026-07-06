import { abbreviateNumber } from '@/app/utils/formatUtils'
import type { IconMeta, IconPosition, LotteryMode } from '../types'
import {
  calculateWidthFitScale,
  type DialogSize,
  type ScaledDialogSize,
} from '@/app/components/dialogs/shared/dialogLayout'

export interface IconButtonBounds {
  left: number
  top: number
  width: number
  height: number
}

/** Calculates the rendered lottery size for a target display width. */
export function calculateLotteryScale(originalSize: DialogSize, targetSize: DialogSize): ScaledDialogSize {
  return calculateWidthFitScale(originalSize, targetSize)
}

/** Builds the primary prize text shown in active/draw/win/fail modes. */
export function getLotteryPrizeText(mode: LotteryMode, prizeCurrency: string, prizeAmount: number): string {
  if (mode === 'fail') return 'No Win'
  return `FREE ${prizeCurrency} ${abbreviateNumber(prizeAmount)}`
}

/** Builds the next regular ticket progress label. */
export function getNextTicketText(ticketProgress: number): string {
  const percent = Math.floor(ticketProgress * 100)
  return `Next: ${String(percent)}%`
}

/** Builds the next golden ticket progress label. */
export function getNextGoldenTicketText(ticketCount: number, ticketsPerGolden: number): string {
  const ticketsTowardGolden = ticketCount % ticketsPerGolden
  return `${String(ticketsTowardGolden)}/${String(ticketsPerGolden)} Tickets`
}

/** Calculates scaled absolute bounds for close/help icon buttons. */
export function getIconButtonBounds(
  position: IconPosition | undefined,
  meta: IconMeta | undefined,
  scale: number,
): IconButtonBounds | null {
  if (!position || !meta) return null

  return {
    left: (position.x - meta.w / 2) * scale,
    top: (position.y - meta.h / 2) * scale,
    width: meta.w * scale,
    height: meta.h * scale,
  }
}
