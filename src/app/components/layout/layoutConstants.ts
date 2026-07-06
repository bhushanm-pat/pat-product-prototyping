/**
 * Layout Constants
 *
 * Shared layout dimensions used across PlayFame components.
 * Separated from PageShell.tsx for fast refresh compatibility.
 */

export const LAYOUT_CONSTANTS = {
  /** Max width of mobile viewport */
  maxWidth: 414,
  /** Header height in pixels */
  headerHeight: 36,
  /** Navigation height in pixels */
  navHeight: 56,
  /** Tabs height in pixels */
  tabsHeight: 48,
} as const
