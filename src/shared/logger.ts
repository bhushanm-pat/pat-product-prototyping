/* eslint-disable no-console -- Centralized logger; all other files must use logger instead of console directly. */

/**
 * Application logger. All runtime logging must go through this module.
 *
 * Direct `console.*` calls are banned by ESLint (`no-console: 'error'`).
 * This single file holds the only sanctioned `console` usage.
 *
 * @example
 *   import { logger } from '@/shared/logger'
 *
 *   logger.warn('[Mock] OTP verified')
 *   logger.error('Theme load failed:', err)
 */
export const logger = {
  /** Warnings and mock-action stubs. */
  warn: (...args: unknown[]): void => {
    console.warn(...args)
  },

  /** Errors and unexpected failures. */
  error: (...args: unknown[]): void => {
    console.error(...args)
  },
}
