/**
 * Flash Offer Utils
 *
 * Animation variants, constants, and formatting utilities
 * shared by the FlashOfferDialog view components.
 */

import { useEffect, useMemo, useRef } from 'react'
import type { Variants } from 'motion/react'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { formatLocale as formatNumber, formatCurrency, formatPrice } from '@/app/utils/formatUtils'

/* ============================================
   CONSTANTS
   ============================================ */

export const CIRCLE_RADIUS = 42
export const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS
const COUNTDOWN_UPDATE_INTERVAL_MS = 200

/* ============================================
   ANIMATION VARIANTS
   ============================================ */

export const viewVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: -12,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
}

/* #1 — Entry focus-pull: blur(3px) → blur(0) alongside stagger */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(3px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.5, rotate: -8 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 200, damping: 16, mass: 0.8, delay: 0.12 },
  },
}

export const priceReveal: Variants = {
  hidden: { opacity: 0, scale: 0.85, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 20, delay: 0.35 },
  },
}

/* ============================================
   FORMATTING UTILITIES
   ============================================ */

// Re-export shared formatters under the names this module's consumers expect
export { formatNumber, formatPrice }

/** Format SC amount with 2 decimal places */
export function formatSC(n: number): string {
  return formatCurrency(n, 'SC')
}

/** Calculate discount percentage from old/new price */
export function calcDiscount(oldPrice: number, newPrice: number): number {
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100)
}

/** Format savings as currency */
export function formatSavings(oldPrice: number, newPrice: number, currency: string): string {
  return formatPrice(oldPrice - newPrice, currency)
}

/* ============================================
   COUNTDOWN HOOK
   ============================================ */

/** Countdown hook — shared between timer display and urgency states */
export function useCountdown(expiresAt: number, onExpire: () => void) {
  const onExpireRef = useRef(onExpire)
  const hasExpiredRef = useRef(false)
  onExpireRef.current = onExpire

  useEffect(() => {
    hasExpiredRef.current = false
  }, [expiresAt])

  const { nowMs } = useCurrentTime({
    enabled: expiresAt > 0 && !hasExpiredRef.current,
    intervalMs: COUNTDOWN_UPDATE_INTERVAL_MS,
  })
  const remainingSeconds = useMemo(() => Math.max(0, Math.ceil((expiresAt - nowMs) / 1000)), [expiresAt, nowMs])

  useEffect(() => {
    if (expiresAt <= 0 || remainingSeconds > 0 || hasExpiredRef.current) return

    hasExpiredRef.current = true
    onExpireRef.current()
  }, [expiresAt, remainingSeconds])

  return remainingSeconds
}
